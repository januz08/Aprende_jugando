export type VoiceRole = 'narrator' | 'mapi' | 'tito';

export interface VoiceInfo {
  name: string;
  lang: string;
  localService?: boolean;
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  voiceName?: string;
  role?: VoiceRole;
  onEnd?: () => void;
}

export interface VoiceService {
  isSupported(): boolean;
  getSpanishVoices(): Promise<VoiceInfo[]>;
  hasSpanishVoice(): Promise<boolean>;
  speak(text: string, opts?: SpeakOptions): void;
  prefetch?(items: ReadonlyArray<{ text: string; role?: VoiceRole }>): void;
  stop(): void;
  onVoicesChanged(cb: () => void): () => void;
}

export const LATAM_REGEX =
  /^es[-_](MX|US|419|CO|AR|CL|PE|VE|SV|GT|HN|NI|CR|PA|EC|BO|PY|UY|DO|PR|CU)/i;

const NEURAL_NAME_RE = /natural|neural|online|enhanced|mejorad|premium|wavenet|studio|google/i;
const GOOD_LATAM_RE =
  /dalia|paulina|paloma|jorge|mia|camila|lupe|salome|salomé|gonzalo|catalina|andres|andrés|valentina|alonso|ximena|sabina|raul|raúl|juan|elena|tomas|tomás|soledad|angelica|diego|carlos|mateo|pablo|rodrigo|emilio/i;
const MALE_LATAM_RE =
  /jorge|raul|raúl|gonzalo|lorenzo|alonso|andres|andrés|carlos|diego|juan|tomas|tomás|emilio|sebas|sebastian|sebastián|pablo|rodrigo|mateo|lucas|luis|enrique|ernesto|gerardo|santiago|hector|héctor|javier|sergio|male|hombre|varon|varón/i;
const FEMALE_LATAM_RE =
  /dalia|paulina|paloma|mia|camila|lupe|salome|salomé|catalina|valentina|ximena|sabina|elena|soledad|angelica|angélica|monica|mónica|laura|sofia|sofía|andrea|tania|valeria|marisol|helena|female|mujer/i;
const ROBOTIC_RE = /espeak|festival|eloquence|compact|pico/i;

export function pickBestSpanishVoice<T extends VoiceInfo>(
  voices: T[],
  preferredName?: string,
  role: VoiceRole = 'narrator'
): T | null {
  const es = voices.filter((v) => /^es([-_]|$)/i.test(v.lang));
  if (preferredName) {
    const found = es.find((v) => v.name === preferredName);
    if (found) return found;
  }

  const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  const score = (v: T): number => {
    let s = 0;
    if (LATAM_REGEX.test(v.lang)) s += 10;
    if (/^es[-_](MX|419|US)/i.test(v.lang)) s += 2;
    if (NEURAL_NAME_RE.test(v.name)) s += 8;
    if (GOOD_LATAM_RE.test(v.name)) s += 3;
    if (ROBOTIC_RE.test(v.name)) s -= 8;
    if (online && v.localService === false) s += 2;
    if (!online && v.localService !== false) s += 3;
    if (role === 'mapi' || role === 'tito') {
      if (MALE_LATAM_RE.test(v.name)) s += 6;
      if (FEMALE_LATAM_RE.test(v.name)) s -= 3;
    } else if (FEMALE_LATAM_RE.test(v.name)) {
      s += 1.5;
    }
    return s;
  };

  const sorted = es.slice().sort((a, b) => score(b) - score(a));
  if (role === 'tito' && sorted.length >= 2) {
    const secondMale = sorted.find(
      (v, idx) => idx > 0 && LATAM_REGEX.test(v.lang) && MALE_LATAM_RE.test(v.name)
    );
    if (secondMale) return secondMale;
  }
  return sorted[0] ?? null;
}
