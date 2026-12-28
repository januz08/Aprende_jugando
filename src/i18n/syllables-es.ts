import { LETTER_NAMES } from './es-419';

export interface ConsonantCue {
  name: string;
  cue: string;
  step: string;
  tap: string;
}

export const CONS_AUDIO: Record<string, ConsonantCue> = {
  M: {
    name: 'eme',
    cue: 'que suena mmm',
    step: 'mmm',
    tap: 'la eme, suena mmm, como en mamá'
  },
  P: {
    name: 'pe',
    cue: 'como en pato',
    step: 'la pe, como en pato',
    tap: 'la pe, como en pato'
  },
  S: {
    name: 'ese',
    cue: 'que suena sss',
    step: 'sss',
    tap: 'la ese, suena sss, como en sapo'
  },
  L: {
    name: 'ele',
    cue: 'que suena lll',
    step: 'lll',
    tap: 'la ele, suena lll, como en luna'
  },
  T: {
    name: 'te',
    cue: 'como en taza',
    step: 'la te, como en taza',
    tap: 'la te, como en taza'
  },
  N: {
    name: 'ene',
    cue: 'que suena nnn',
    step: 'nnn',
    tap: 'la ene, suena nnn, como en nube'
  },
  D: {
    name: 'de',
    cue: 'como en dado',
    step: 'la de, como en dado',
    tap: 'la de, como en dado'
  },
  F: {
    name: 'efe',
    cue: 'que suena fff',
    step: 'fff',
    tap: 'la efe, suena fff, como en foca'
  },
  B: {
    name: 'be',
    cue: 'como en barco',
    step: 'la be, como en barco',
    tap: 'la be, como en barco'
  },
  R: {
    name: 'erre',
    cue: 'que suena fuerte, rrr',
    step: 'rrr',
    tap: 'la erre fuerte, suena rrr, como en ratón'
  },
  V: {
    name: 've',
    cue: 'como en vaca',
    step: 'la ve, como en vaca',
    tap: 'la ve, como en vaca'
  },
  J: {
    name: 'jota',
    cue: 'que suena jjj',
    step: 'jjj',
    tap: 'la jota, suena jjj, como en jirafa'
  }
};

const VOWEL_STRESSED: Record<string, string> = {
  a: 'á',
  e: 'é',
  i: 'í',
  o: 'ó',
  u: 'ú'
};

export function vowelSay(v: string): string {
  const low = v.toLowerCase();
  return VOWEL_STRESSED[low] ?? low;
}

/**
 * Convierte una sílaba simple (p.ej. "me", "to", "ra") en una grafía con tilde
 * (y "rr" para r inicial fuerte) para que los motores TTS en español la pronuncien
 * siempre como sílaba tónica clara y no la confundan con átonas o inglés.
 */
export function syllableSpeak(syl: string): string {
  const clean = syl.toLowerCase().trim();
  if (clean.length !== 2) return clean;
  const c = clean[0]!;
  const v = clean[1]!;
  const sv = VOWEL_STRESSED[v] ?? v;
  const sc = c === 'r' ? 'rr' : c;
  return `${sc}${sv}`;
}

export function syllableOptionCue(val: string): string {
  const clean = val.toLowerCase().trim();
  if (clean.length === 1) {
    if (clean in VOWEL_STRESSED) {
      return `la vocal ${vowelSay(clean)}`;
    }
    const upper = clean.toUpperCase();
    return CONS_AUDIO[upper]?.tap ?? `la letra ${LETTER_NAMES[upper] ?? clean}`;
  }
  return `la sílaba ${syllableSpeak(clean)}`;
}

export const SYLLABLE_EXAMPLE: Record<string, string> = {
  ma: 'manzana',
  me: 'melón',
  mi: 'miel',
  mo: 'mono',
  mu: 'muñeca',
  pa: 'pato',
  pe: 'pelota',
  pi: 'piña',
  po: 'pollo',
  pu: 'puerta',
  sa: 'sapo',
  se: 'semilla',
  si: 'silla',
  so: 'sopa',
  su: 'suma',
  la: 'lápiz',
  le: 'león',
  li: 'limón',
  lo: 'lobo',
  lu: 'luna',
  ta: 'taza',
  te: 'tetera',
  ti: 'tigre',
  to: 'tomate',
  tu: 'tucán',
  na: 'naranja',
  ne: 'nene',
  ni: 'nido',
  no: 'noche',
  nu: 'nube',
  da: 'dado',
  de: 'dedo',
  di: 'dinosaurio',
  do: 'dona',
  du: 'dulce',
  fa: 'familia',
  fe: 'feria',
  fi: 'fiesta',
  fo: 'foca',
  fu: 'fuego',
  ba: 'barco',
  be: 'bebé',
  bi: 'bici',
  bo: 'bota',
  bu: 'búho',
  ra: 'ratón',
  re: 'regalo',
  ri: 'río',
  ro: 'rosa',
  ru: 'rueda',
  va: 'vaca',
  ve: 'vela',
  vi: 'violín',
  vo: 'volcán',
  vu: 'vuelo',
  ja: 'jabón',
  je: 'jefe',
  ji: 'jirafa',
  jo: 'joya',
  ju: 'juguete'
};
