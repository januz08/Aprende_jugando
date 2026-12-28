import type { CategoryPlugin } from '../types';
import { LETTER_NAMES, VOWELS } from '../../i18n/es-419';
import { letOpts, pick, rand } from '../utils';

const EASY_CONS = ['M', 'P', 'S', 'L', 'T', 'N'] as const;
const MID_CONS = ['M', 'P', 'S', 'L', 'T', 'N', 'D', 'F', 'B', 'R'] as const;
const ALL_CONS = ['M', 'P', 'S', 'L', 'T', 'N', 'D', 'F', 'B', 'R', 'V', 'J'] as const;
const LOW_VOWELS = VOWELS.map((v) => v.toLowerCase());

interface SyllableWord {
  word: string;
  syl: string;
  rest: string;
  emoji: string;
}

const SYLLABLE_WORDS: readonly SyllableWord[] = [
  { word: 'manzana', syl: 'ma', rest: 'nzana', emoji: '🍎' },
  { word: 'melón', syl: 'me', rest: 'lón', emoji: '🍈' },
  { word: 'mono', syl: 'mo', rest: 'no', emoji: '🐒' },
  { word: 'pato', syl: 'pa', rest: 'to', emoji: '🦆' },
  { word: 'pelota', syl: 'pe', rest: 'lota', emoji: '⚽' },
  { word: 'piña', syl: 'pi', rest: 'ña', emoji: '🍍' },
  { word: 'pollo', syl: 'po', rest: 'llo', emoji: '🐥' },
  { word: 'sapo', syl: 'sa', rest: 'po', emoji: '🐸' },
  { word: 'sopa', syl: 'so', rest: 'pa', emoji: '🍲' },
  { word: 'luna', syl: 'lu', rest: 'na', emoji: '🌙' },
  { word: 'león', syl: 'le', rest: 'ón', emoji: '🦁' },
  { word: 'limón', syl: 'li', rest: 'món', emoji: '🍋' },
  { word: 'taza', syl: 'ta', rest: 'za', emoji: '☕' },
  { word: 'tomate', syl: 'to', rest: 'mate', emoji: '🍅' },
  { word: 'nube', syl: 'nu', rest: 'be', emoji: '☁️' },
  { word: 'nido', syl: 'ni', rest: 'do', emoji: '🪺' },
  { word: 'dado', syl: 'da', rest: 'do', emoji: '🎲' },
  { word: 'foca', syl: 'fo', rest: 'ca', emoji: '🦭' },
  { word: 'barco', syl: 'ba', rest: 'rco', emoji: '⛵' },
  { word: 'bota', syl: 'bo', rest: 'ta', emoji: '🥾' },
  { word: 'ratón', syl: 'ra', rest: 'tón', emoji: '🐭' },
  { word: 'regalo', syl: 're', rest: 'galo', emoji: '🎁' },
  { word: 'vaca', syl: 'va', rest: 'ca', emoji: '🐮' },
  { word: 'jirafa', syl: 'ji', rest: 'rafa', emoji: '🦒' }
];

function syllablePool(cons: readonly string[]): string[] {
  const out: string[] = [];
  for (const c of cons) {
    const lc = c.toLowerCase();
    for (const v of LOW_VOWELS) {
      out.push(`${lc}${v}`);
    }
  }
  return out;
}

function syllableDistractorPool(cUpper: string, vLower: string, cons: readonly string[]): string[] {
  const lc = cUpper.toLowerCase();
  const sameCons = LOW_VOWELS.filter((v) => v !== vLower).map((v) => `${lc}${v}`);
  const sameVowel = cons.filter((c) => c !== cUpper).map((c) => `${c.toLowerCase()}${vLower}`);
  return [...sameCons, ...sameVowel, ...syllablePool(cons)];
}

export const silabasPlugin: CategoryPlugin = {
  id: 'silabas',
  name: 'Sílabas',
  glyph: 'ma',
  color: '#9c36b5',
  levels: () => [
    'Sílabas fáciles (m, p, s, l, t, n)',
    'Armar y completar sílabas',
    'Sílabas en palabras'
  ],
  generate(level) {
    if (level === 0) {
      const cUpper = pick(EASY_CONS);
      const cLower = cUpper.toLowerCase();
      const v = pick(LOW_VOWELS);
      const syl = `${cLower}${v}`;
      const cName = LETTER_NAMES[cUpper] ?? cLower;
      const pool = syllableDistractorPool(cUpper, v, EASY_CONS);

      return {
        key: `f${syl}`,
        kind: 'text',
        text: 'Junta la letra y la vocal:',
        say: `Si abrazamos la ${cName} con la ${v}, ¿cómo suenan juntas?`,
        explain: `Haz los dos soniditos pegaditos: ${cLower}... ${v}... ¡dilo rápido en una sola palmada!`,
        vis: { type: 'syllable-mix', left: cLower, right: v },
        mk: (ex) => letOpts(syl, 3, pool, ex),
        ans: syl,
        sayAns: syl,
        okVis: { type: 'syllable-mix', left: cLower, right: v, result: syl },
        okSay: `¡Sí! La ${cName} y la ${v} juntas dicen ${syl}.`
      };
    }

    if (level === 1) {
      const mode = rand(0, 2);
      const cUpper = pick(MID_CONS);
      const cLower = cUpper.toLowerCase();
      const v = pick(LOW_VOWELS);
      const syl = `${cLower}${v}`;
      const cName = LETTER_NAMES[cUpper] ?? cLower;

      if (mode === 0) {
        const pool = syllableDistractorPool(cUpper, v, MID_CONS);
        return {
          key: `f${syl}`,
          kind: 'text',
          text: 'Junta la letra y la vocal:',
          say: `Si abrazamos la ${cName} con la ${v}, ¿cómo suenan juntas?`,
          explain: `Haz los dos soniditos sin parar: ${cLower}... ${v}... ¡juntas forman una sílaba!`,
          vis: { type: 'syllable-mix', left: cLower, right: v },
          mk: (ex) => letOpts(syl, 4, pool, ex),
          ans: syl,
          sayAns: syl,
          okVis: { type: 'syllable-mix', left: cLower, right: v, result: syl },
          okSay: `¡Muy bien! La ${cName} y la ${v} dicen ${syl}.`
        };
      }

      if (mode === 1) {
        return {
          key: `v${syl}`,
          kind: 'text',
          text: '¿Qué vocal completa la sílaba?',
          say: `Para decir ${syl}, ya tenemos la ${cName}. ¿Qué vocal le falta?`,
          explain: `Di despacito: ${syl}. Al final suena una de las cinco vocales: ¿es a, e, i, o, o u?`,
          vis: { type: 'syllable-mix', left: cLower, right: '?', result: syl },
          mk: (ex) => letOpts(v, 4, LOW_VOWELS, ex),
          ans: v,
          sayAns: v,
          okVis: { type: 'syllable-mix', left: cLower, right: v, result: syl },
          okSay: `¡Eso es! La ${cName} con la ${v} dice ${syl}.`
        };
      }

      const consLowers = MID_CONS.map((x) => x.toLowerCase());
      return {
        key: `c${syl}`,
        kind: 'text',
        text: '¿Qué letra completa la sílaba?',
        say: `Para decir ${syl}, ya tenemos la ${v}. ¿Qué letra va al principio?`,
        explain: `Aplaude conmigo: ${syl}. Ya está la vocal ${v}. Toca la letra que suena al principio.`,
        vis: { type: 'syllable-mix', left: '?', right: v, result: syl },
        mk: (ex) => letOpts(cLower, 4, consLowers, ex),
        ans: cLower,
        sayAns: cName,
        okVis: { type: 'syllable-mix', left: cLower, right: v, result: syl },
        okSay: `¡Genial! La ${cName} con la ${v} dice ${syl}.`
      };
    }

    const mode = rand(0, 2);
    if (mode === 0) {
      const cUpper = pick(ALL_CONS);
      const cLower = cUpper.toLowerCase();
      const v = pick(LOW_VOWELS);
      const syl = `${cLower}${v}`;
      const cName = LETTER_NAMES[cUpper] ?? cLower;
      const pool = syllableDistractorPool(cUpper, v, ALL_CONS);

      return {
        key: `f${syl}`,
        kind: 'text',
        text: 'Junta la letra y la vocal:',
        say: `Si abrazamos la ${cName} con la ${v}, ¿cómo suenan juntas?`,
        explain: `Pega la ${cLower} con la ${v} juntitas: ${cLower}... ${v}... ¡dilo rápido y tócala abajo!`,
        vis: { type: 'syllable-mix', left: cLower, right: v },
        mk: (ex) => letOpts(syl, 4, pool, ex),
        ans: syl,
        sayAns: syl,
        okVis: { type: 'syllable-mix', left: cLower, right: v, result: syl },
        okSay: `¡Bravo! La ${cName} y la ${v} dicen ${syl}.`
      };
    }

    const entry = pick(SYLLABLE_WORDS);
    const cUpper = entry.syl[0]!.toUpperCase();
    const vLower = entry.syl[1]!;
    const pool = syllableDistractorPool(cUpper, vLower, ALL_CONS);
    return {
      key: `w${entry.word}`,
      kind: 'text',
      text: '¿Con qué sílaba empieza?',
      say: `Mira el dibujo: ${entry.word}. ¿Con qué pedacito empieza ${entry.word}?`,
      explain: `Da una palmada por cada pedacito de ${entry.word}. ¡Toca el primer pedacito que suena al empezar!`,
      vis: { type: 'word', emoji: entry.emoji, masked: `__${entry.rest}` },
      mk: (ex) => letOpts(entry.syl, 4, pool, ex),
      ans: entry.syl,
      sayAns: entry.syl,
      okVis: { type: 'word', emoji: entry.emoji, masked: entry.word },
      okSay: `¡Sí! ${entry.word} empieza con ${entry.syl}.`
    };
  }
};
