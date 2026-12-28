import type { SpeakOptions, VoiceInfo, VoiceService } from './voice.interface';
import { WebSpeechVoiceService } from './web-voice';

interface TauriInternals {
  invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
}

function getTauriInvoke(): TauriInternals['invoke'] | null {
  const w = window as unknown as {
    __TAURI_INTERNALS__?: TauriInternals;
    __TAURI__?: { core?: TauriInternals };
  };
  return w.__TAURI_INTERNALS__?.invoke ?? w.__TAURI__?.core?.invoke ?? null;
}

export class TauriVoiceService implements VoiceService {
  private fallback = new WebSpeechVoiceService();
  private token = 0;

  isSupported(): boolean {
    return true;
  }

  async getSpanishVoices(): Promise<VoiceInfo[]> {
    const invoke = getTauriInvoke();
    if (invoke) {
      try {
        const list = await invoke<Array<{ name: string; language: string }>>(
          'plugin:tts|get_voices'
        );
        const es = list
          .filter((v) => /^es([-_]|$)/i.test(v.language))
          .map((v) => ({ name: v.name, lang: v.language, localService: true }));
        if (es.length > 0) return es;
      } catch {
        // Fallback a Web Speech
      }
    }
    return this.fallback.getSpanishVoices();
  }

  async hasSpanishVoice(): Promise<boolean> {
    const v = await this.getSpanishVoices();
    return v.length > 0;
  }

  speak(text: string, opts: SpeakOptions = {}): void {
    const invoke = getTauriInvoke();
    if (!invoke) {
      this.fallback.speak(text, opts);
      return;
    }
    const myTok = ++this.token;
    this.stopInternal();

    const isShortPhonetic =
      text.length <= 24 || /\b(sílaba|vocal|letra|mmm|sss|lll|nnn|fff|rrr|jjj)\b/i.test(text);
    const baseRate = opts.rate ?? 0.86;
    const basePitch = Math.max(0.65, Math.min(1.15, opts.pitch ?? 0.75));

    invoke('plugin:tts|speak', {
      text,
      lang: 'es-MX',
      rate: isShortPhonetic ? Math.min(0.86, baseRate) : baseRate,
      pitch: isShortPhonetic ? Math.max(0.86, basePitch) : basePitch,
      volume: opts.volume ?? 1
    })
      .then(() => {
        if (myTok === this.token) opts.onEnd?.();
      })
      .catch(() => {
        if (myTok === this.token) this.fallback.speak(text, opts);
      });
  }

  stop(): void {
    this.token++;
    this.stopInternal();
    this.fallback.stop();
  }

  private stopInternal(): void {
    const invoke = getTauriInvoke();
    invoke?.('plugin:tts|stop').catch(() => {});
  }

  onVoicesChanged(cb: () => void): () => void {
    return this.fallback.onVoicesChanged(cb);
  }
}
