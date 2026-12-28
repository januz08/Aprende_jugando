import type { SpeakOptions, VoiceInfo, VoiceService } from './voice.interface';
import { WebSpeechVoiceService } from './web-voice';

interface CapacitorTtsPlugin {
  getSupportedVoices?: () => Promise<{
    voices: Array<{ name: string; lang: string; localService?: boolean }>;
  }>;
  getSupportedLanguages?: () => Promise<{ languages: string[] }>;
  speak?: (opts: {
    text: string;
    lang: string;
    rate: number;
    pitch: number;
    volume: number;
    category: string;
  }) => Promise<void>;
  stop?: () => Promise<void>;
}

function getCapTts(): CapacitorTtsPlugin | null {
  const w = window as unknown as {
    Capacitor?: { Plugins?: { TextToSpeech?: CapacitorTtsPlugin } };
  };
  return w.Capacitor?.Plugins?.TextToSpeech ?? null;
}

export class CapacitorVoiceService implements VoiceService {
  private fallback = new WebSpeechVoiceService();
  private token = 0;

  isSupported(): boolean {
    return true;
  }

  async getSpanishVoices(): Promise<VoiceInfo[]> {
    try {
      const tts = getCapTts();
      if (!tts?.getSupportedVoices) return [{ name: 'Español (México)', lang: 'es-MX', localService: true }];
      const { voices } = await tts.getSupportedVoices();
      return voices
        .filter((v) => /^es([-_]|$)/i.test(v.lang))
        .map((v) => ({ name: v.name, lang: v.lang, localService: v.localService }));
    } catch {
      return [{ name: 'Español (México)', lang: 'es-MX', localService: true }];
    }
  }

  async hasSpanishVoice(): Promise<boolean> {
    try {
      const tts = getCapTts();
      if (!tts?.getSupportedLanguages) return true;
      const { languages } = await tts.getSupportedLanguages();
      return languages.some((l) => /^es([-_]|$)/i.test(l));
    } catch {
      return true;
    }
  }

  speak(text: string, opts: SpeakOptions = {}): void {
    const tts = getCapTts();
    if (!tts?.speak) {
      this.fallback.speak(text, opts);
      return;
    }
    const myTok = ++this.token;
    this.stopInternal();
    const isShortPhonetic =
      text.length <= 24 || /\b(sílaba|vocal|letra|mmm|sss|lll|nnn|fff|rrr|jjj)\b/i.test(text);
    const baseRate = opts.rate ?? 0.86;
    const basePitch = Math.max(0.65, Math.min(1.15, opts.pitch ?? 0.75));
    const rate = isShortPhonetic ? Math.min(0.86, baseRate) : baseRate;
    const pitch = isShortPhonetic ? Math.max(0.86, basePitch) : basePitch;
    const volume = Math.max(0, Math.min(1, opts.volume ?? 1));

    tts
      .speak({
        text,
        lang: 'es-MX',
        rate,
        pitch,
        volume,
        category: 'ambient'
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
    getCapTts()?.stop?.().catch(() => {});
  }

  onVoicesChanged(): () => void {
    return () => {};
  }
}
