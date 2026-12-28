import {
  pickBestSpanishVoice,
  type SpeakOptions,
  type VoiceInfo,
  type VoiceRole,
  type VoiceService
} from './voice.interface';

const TTS_IDB_NAME = 'aprendoJugandoTTS';
const TTS_IDB_STORE = 'clips';
const MAX_MEM_CLIPS = 120;
const memCache = new Map<string, Blob>();
const inflightMap = new Map<string, Promise<Blob | null>>();

function openTtsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(TTS_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(TTS_IDB_STORE)) {
        db.createObjectStore(TTS_IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readClipFromIdb(key: string): Promise<Blob | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    const db = await openTtsDb();
    return await new Promise<Blob | null>((resolve) => {
      const tx = db.transaction(TTS_IDB_STORE, 'readonly');
      const req = tx.objectStore(TTS_IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function writeClipToIdb(key: string, blob: Blob): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    const db = await openTtsDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(TTS_IDB_STORE, 'readwrite');
      tx.objectStore(TTS_IDB_STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignorar errores de cuota
  }
}

function setMemClip(key: string, blob: Blob): void {
  if (memCache.has(key)) memCache.delete(key);
  memCache.set(key, blob);
  if (memCache.size > MAX_MEM_CLIPS) {
    const oldest = memCache.keys().next().value;
    if (oldest !== undefined) memCache.delete(oldest);
  }
}

const TTS_CACHE_PREFIX = 'v3-silabas::';
const LIVE_TTS_WAIT_MS = 1600;
const FETCH_TTS_TIMEOUT_MS = 9000;
const MAX_PREFETCH_CONCURRENCY = 1;

export class WebSpeechVoiceService implements VoiceService {
  private synth = typeof window !== 'undefined' ? (window.speechSynthesis ?? null) : null;
  private fallbackTimer: number | null = null;
  private token = 0;
  private activeAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private activeSpeechFetches = 0;
  private neuralCooldownUntil = 0;
  private prefetchQueue: Array<{ text: string; role: VoiceRole }> = [];
  private prefetchActive = 0;
  private prefetchQueuedKeys = new Set<string>();
  private prefetchTimer: number | null = null;

  isSupported(): boolean {
    return Boolean(this.synth || typeof Audio !== 'undefined');
  }

  async getSpanishVoices(): Promise<VoiceInfo[]> {
    if (!this.synth) return [];
    return this.synth
      .getVoices()
      .filter((v) => /^es([-_]|$)/i.test(v.lang))
      .map((v) => ({ name: v.name, lang: v.lang, localService: v.localService }));
  }

  async hasSpanishVoice(): Promise<boolean> {
    if (!this.synth) return true;
    if (typeof navigator !== 'undefined' && navigator.onLine !== false) return true;
    const all = this.synth.getVoices();
    if (all.length === 0) return true;
    return Boolean(pickBestSpanishVoice(await this.getSpanishVoices()));
  }

  private isShortPhonetic(text: string): boolean {
    return text.length <= 24 || /\b(sílaba|vocal|letra|mmm|sss|lll|nnn|fff|rrr|jjj)\b/i.test(text);
  }

  private async getCachedClip(key: string): Promise<Blob | null> {
    const mem = memCache.get(key);
    if (mem) return mem;
    const idbClip = await readClipFromIdb(key);
    if (idbClip) {
      setMemClip(key, idbClip);
      return idbClip;
    }
    return null;
  }

  private async fetchNeuralClip(text: string, role: VoiceRole): Promise<Blob | null> {
    const key = `${TTS_CACHE_PREFIX}${role}::${text}`;
    const cached = await this.getCachedClip(key);
    if (cached) return cached;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    if (Date.now() < this.neuralCooldownUntil) return null;

    const existing = inflightMap.get(key);
    if (existing) return existing;

    const reqPromise = (async (): Promise<Blob | null> => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TTS_TIMEOUT_MS);

      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, role }),
          signal: controller.signal
        });
        if (!res.ok) {
          if (res.status === 429) {
            this.neuralCooldownUntil = Date.now() + 45000;
          } else if (
            res.status === 401 ||
            res.status === 403 ||
            res.status === 404 ||
            res.status === 503
          ) {
            this.neuralCooldownUntil = Date.now() + 60000;
          }
          return null;
        }
        const blob = await res.blob();
        if (!blob.size) return null;
        setMemClip(key, blob);
        void writeClipToIdb(key, blob);
        return blob;
      } catch {
        return null;
      } finally {
        window.clearTimeout(timeoutId);
        inflightMap.delete(key);
      }
    })();

    inflightMap.set(key, reqPromise);
    return reqPromise;
  }

  private pumpPrefetch(): void {
    if (this.activeSpeechFetches > 0) {
      if (this.prefetchTimer === null) {
        this.prefetchTimer = window.setTimeout(() => {
          this.prefetchTimer = null;
          this.pumpPrefetch();
        }, 300);
      }
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (Date.now() < this.neuralCooldownUntil) return;

    while (this.prefetchActive < MAX_PREFETCH_CONCURRENCY && this.prefetchQueue.length > 0) {
      const next = this.prefetchQueue.shift()!;
      const key = `${TTS_CACHE_PREFIX}${next.role}::${next.text}`;
      this.prefetchQueuedKeys.delete(key);
      if (memCache.has(key) || inflightMap.has(key)) continue;

      this.prefetchActive++;
      void this.fetchNeuralClip(next.text, next.role).finally(() => {
        this.prefetchActive--;
        this.pumpPrefetch();
      });
    }
  }

  prefetch(items: ReadonlyArray<{ text: string; role?: VoiceRole }>): void {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (Date.now() < this.neuralCooldownUntil) return;
    for (const item of items.slice(0, 6)) {
      const t = item.text.trim();
      if (!t || t.length > 400) continue;
      const role: VoiceRole = item.role ?? 'narrator';
      const key = `${TTS_CACHE_PREFIX}${role}::${t}`;
      if (memCache.has(key) || inflightMap.has(key) || this.prefetchQueuedKeys.has(key)) continue;
      this.prefetchQueuedKeys.add(key);
      this.prefetchQueue.push({ text: t, role });
    }
    if (this.prefetchQueue.length > 10) {
      const dropped = this.prefetchQueue.splice(0, this.prefetchQueue.length - 10);
      for (const d of dropped) {
        this.prefetchQueuedKeys.delete(`${TTS_CACHE_PREFIX}${d.role}::${d.text}`);
      }
    }
    if (this.prefetchTimer === null) {
      this.prefetchTimer = window.setTimeout(() => {
        this.prefetchTimer = null;
        this.pumpPrefetch();
      }, 450);
    }
  }

  speak(text: string, opts: SpeakOptions = {}): void {
    this.stop();
    const clean = text.trim();
    if (!clean) {
      opts.onEnd?.();
      return;
    }

    const myTok = ++this.token;
    const role: VoiceRole = opts.role ?? 'narrator';
    const est = 1100 + clean.length * 72;

    let finished = false;
    const done = () => {
      if (finished || myTok !== this.token) return;
      finished = true;
      if (this.fallbackTimer !== null) {
        window.clearTimeout(this.fallbackTimer);
        this.fallbackTimer = null;
      }
      this.cleanupAudio();
      opts.onEnd?.();
    };

    const canTryNeural = !opts.voiceName && clean.length <= 400 && typeof Audio !== 'undefined';
    if (!canTryNeural) {
      this.speakNative(clean, opts, myTok, est, done);
      return;
    }

    const key = `${TTS_CACHE_PREFIX}${role}::${clean}`;
    const mem = memCache.get(key);
    if (mem) {
      this.playBlob(mem, clean, opts, myTok, est, done);
      return;
    }

    if (
      (typeof navigator !== 'undefined' && navigator.onLine === false) ||
      Date.now() < this.neuralCooldownUntil
    ) {
      this.speakNative(clean, opts, myTok, est, done);
      return;
    }

    let settled = false;
    this.activeSpeechFetches++;
    const releasePriority = () => {
      this.activeSpeechFetches = Math.max(0, this.activeSpeechFetches - 1);
      if (this.activeSpeechFetches === 0 && this.prefetchQueue.length > 0) {
        this.pumpPrefetch();
      }
    };

    // Si el clip aún no está en caché y el servidor tarda >1.9s, reproducir voz nativa al instante
    // y dejar que la descarga continúe en segundo plano para la próxima vez.
    const fastFallback = window.setTimeout(() => {
      if (settled || myTok !== this.token) return;
      settled = true;
      this.speakNative(clean, opts, myTok, est, done);
    }, LIVE_TTS_WAIT_MS);

    void this.fetchNeuralClip(clean, role)
      .then((blob) => {
        window.clearTimeout(fastFallback);
        if (settled || myTok !== this.token) return;
        settled = true;
        if (!blob) {
          this.speakNative(clean, opts, myTok, est, done);
          return;
        }
        this.playBlob(blob, clean, opts, myTok, est, done);
      })
      .finally(() => {
        window.clearTimeout(fastFallback);
        releasePriority();
      });
  }

  private playBlob(
    blob: Blob,
    clean: string,
    opts: SpeakOptions,
    myTok: number,
    est: number,
    done: () => void
  ): void {
    try {
      const url = URL.createObjectURL(blob);
      this.activeObjectUrl = url;
      const audio = new Audio(url);
      audio.volume = Math.max(0, Math.min(1, opts.volume ?? 1));
      audio.playbackRate = 1.0;
      this.activeAudio = audio;
      audio.onended = done;
      audio.onerror = () => {
        if (myTok !== this.token) return;
        this.cleanupAudio();
        this.speakNative(clean, opts, myTok, est, done);
      };
      this.fallbackTimer = window.setTimeout(done, est + 4000);
      void audio.play().catch(() => {
        if (myTok !== this.token) return;
        this.cleanupAudio();
        this.speakNative(clean, opts, myTok, est, done);
      });
    } catch {
      this.speakNative(clean, opts, myTok, est, done);
    }
  }

  private async waitForVoices(): Promise<SpeechSynthesisVoice[]> {
    if (!this.synth) return [];
    const current = this.synth.getVoices();
    if (current.length > 0) return current;
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        this.synth?.removeEventListener?.('voiceschanged', finish);
        resolve(this.synth?.getVoices() ?? []);
      };
      const timer = window.setTimeout(finish, 150);
      this.synth?.addEventListener?.('voiceschanged', finish);
    });
  }

  private speakNative(
    text: string,
    opts: SpeakOptions,
    myTok: number,
    est: number,
    done: () => void
  ): void {
    if (myTok !== this.token) return;
    if (!this.synth) {
      this.fallbackTimer = window.setTimeout(done, est);
      return;
    }

    const role = opts.role ?? 'narrator';
    const shortCue = this.isShortPhonetic(text);
    void this.waitForVoices().then((voices) => {
      if (myTok !== this.token || !this.synth) return;
      // Breve pausa tras cancel() para evitar que Chrome/Edge/Android omitan la reproducción en silencio
      window.setTimeout(() => {
        if (myTok !== this.token || !this.synth) return;
        try {
          try {
            this.synth.resume();
          } catch {
            // ignore resume errors on browsers without pause/resume
          }
          const u = new SpeechSynthesisUtterance(text);
          const best = pickBestSpanishVoice(voices, opts.voiceName, role);
          u.lang = best ? best.lang.replace('_', '-') : 'es-MX';
          if (best) u.voice = best;
          const baseRate = opts.rate ?? (role === 'tito' ? 0.9 : 0.86);
          const basePitch = opts.pitch ?? (role === 'tito' ? 0.8 : role === 'mapi' ? 0.72 : 0.75);
          u.rate = shortCue ? Math.min(0.86, baseRate) : baseRate;
          u.pitch = shortCue ? Math.max(0.86, basePitch) : basePitch;
          u.volume = Math.max(0, Math.min(1, opts.volume ?? 1));
          u.onend = done;
          u.onerror = done;
          this.synth.speak(u);
          this.fallbackTimer = window.setTimeout(done, est + 3500);
        } catch {
          this.fallbackTimer = window.setTimeout(done, est);
        }
      }, 20);
    });
  }

  private cleanupAudio(): void {
    if (this.activeAudio) {
      try {
        this.activeAudio.onended = null;
        this.activeAudio.onerror = null;
        this.activeAudio.pause();
        this.activeAudio.src = '';
      } catch {
        // ignore
      }
      this.activeAudio = null;
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
  }

  stop(): void {
    this.token++;
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    this.cleanupAudio();
    try {
      this.synth?.cancel();
    } catch {
      // ignore
    }
  }

  onVoicesChanged(cb: () => void): () => void {
    if (!this.synth) return () => {};
    this.synth.addEventListener?.('voiceschanged', cb);
    return () => this.synth?.removeEventListener?.('voiceschanged', cb);
  }
}
