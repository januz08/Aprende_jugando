import type { CategoryPlugin } from '../types';
import { VOWELS } from '../../i18n/es-419';
import {
  CONS_AUDIO,
  SYLLABLE_EXAMPLE,
  syllableOptionCue,
  syllableSpeak,
  vowelSay
} from '../../i18n/syllables-es';
import { letOpts, pick, rand } from '../utils';

const EASY_CONS = ['M', 'P', 'S', 'L', 'T', 'N'] as const;
const MID_CONS = ['M', 'P', 'S', 'L', 'T', 'N', 'D', 'F', 'B', 'R'] as const;
const ALL_CONS = ['M', 'P', 'S', 'L', 'T', 'N', 'D', 'F', 'B', 'R', 'V', 'J'] as const;
const LOW_VOWELS = VOWELS.map((v) => v.toLowerCase());

interface SyllableWord {
  word: string;
  parts: string;
  syl: string;
  rest: string;
  emoji: string;
}

const SYLLABLE_WORDS: readonly SyllableWord[] = [
  { word: 'manzana', parts: 'man, za, na', syl: 'ma', rest: 'nzana', emoji: '🍎' },
  { word: 'melón', parts: 'me, lón', syl: 'me', rest: 'lón', emoji: '🍈' },
  { word: 'mono', parts: 'mo, no', syl: 'mo', rest: 'no', emoji: '🐒' },
  { word: 'pato', parts: 'pa, to', syl: 'pa', rest: 'to', emoji: '🦆' },
  { word: 'pelota', parts: 'pe, lo, ta', syl: 'pe', rest: 'lota', emoji: '⚽' },
  { word: 'piña', parts: 'pi, ña', syl: 'pi', rest: 'ña', emoji: '🍍' },
  { word: 'pollo', parts: 'po, llo', syl: 'po', rest: 'llo', emoji: '🐥' },
  { word: 'sapo', parts: 'sa, po', syl: 'sa', rest: 'po', emoji: '🐸' },
  { word: 'sopa', parts: 'so, pa', syl: 'so', rest: 'pa', emoji: '🍲' },
  { word: 'luna', parts: 'lu, na', syl: 'lu', rest: 'na', emoji: '🌙' },
  { word: 'león', parts: 'le, ón', syl: 'le', rest: 'ón', emoji: '🦁' },
  { word: 'limón', parts: 'li, món', syl: 'li', rest: 'món', emoji: '🍋' },
  { word: 'taza', parts: 'ta, za', syl: 'ta', rest: 'za', emoji: '☕' },
  { word: 'tomate', parts: 'to, ma, te', syl: 'to', rest: 'mate', emoji: '🍅' },
  { word: 'nube', parts: 'nu, be', syl: 'nu', rest: 'be', emoji: '☁️' },
  { word: 'nido', parts: 'ni, do', syl: 'ni', rest: 'do', emoji: '🪺' },
  { word: 'dado', parts: 'da, do', syl: 'da', rest: 'do', emoji: '🎲' },
  { word: 'foca', parts: 'fo, ca', syl: 'fo', rest: 'ca', emoji: '🦭' },
  { word: 'barco', parts: 'bar, co', syl: 'ba', rest: 'rco', emoji: '⛵' },
  { word: 'bota', parts: 'bo, ta', syl: 'bo', rest: 'ta', emoji: '🥾' },
  { word: 'ratón', parts: 'rra, tón', syl: 'ra', rest: 'tón', emoji: '🐭' },
  { word: 'regalo', parts: 'rre, ga, lo', syl: 're', rest: 'galo', emoji: '🎁' },
  { word: 'vaca', parts: 'va, ca', syl: 'va', rest: 'ca', emoji: '🐮' },
  { word: 'jirafa', parts: 'ji, ra, fa', syl: 'ji', rest: 'rafa', emoji: '🦒' }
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

function buildFusionQuestion(cUpper: string, v: string, optCount: number, cons: readonly string[]) {
  const cLower = cUpper.toLowerCase();
  const syl = `${cLower}${v}`;
  const cAudio = CONS_AUDIO[cUpper] ?? {
    name: cLower,
    cue: `como la ${cLower}`,
    step: cLower,
    tap: `la letra ${cLower}`
  };
  const vSay = vowelSay(v);
  const sylSay = syllableSpeak(syl);
  const pool = syllableDistractorPool(cUpper, v, cons);

  return {
    key: `f${syl}`,
    kind: 'text' as const,
    text: 'Junta la letra y la vocal:',
    say: `Escucha bien: si juntamos la ${cAudio.name}, ${cAudio.cue}, con la vocal ${vSay}, ¿cómo suenan juntas?`,
    explain: `Primero di ${cAudio.step}, y luego pega la vocal ${vSay}. Puedes tocar el dibujito de bocina en cada opción para escucharla.`,
    vis: {
      type: 'syllable-mix' as const,
      left: cLower,
      right: v,
      sayLeft: cAudio.tap,
      sayRight: `la vocal ${vSay}`
    },
    mk: (ex?: Set<string>) => letOpts(syl, optCount, pool, ex),
    ans: syl,
    sayAns: syllableOptionCue(syl),
    okVis: {
      type: 'syllable-mix' as const,
      left: cLower,
      right: v,
      result: syl,
      sayLeft: cAudio.tap,
      sayRight: `la vocal ${vSay}`,
      sayResult: syllableOptionCue(syl)
    },
    okSay: `¡Sí! La ${cAudio.name} con la vocal ${vSay} juntas dicen: ${sylSay}.`
  };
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
      return buildFusionQuestion(pick(EASY_CONS), pick(LOW_VOWELS), 3, EASY_CONS);
    }

    if (level === 1) {
      const mode = rand(0, 2);
      const cUpper = pick(MID_CONS);
      const cLower = cUpper.toLowerCase();
      const v = pick(LOW_VOWELS);
      const syl = `${cLower}${v}`;
      const cAudio = CONS_AUDIO[cUpper] ?? {
        name: cLower,
        cue: `como la ${cLower}`,
        step: cLower,
        tap: `la letra ${cLower}`
      };
      const vSay = vowelSay(v);
      const sylSay = syllableSpeak(syl);
      const example = SYLLABLE_EXAMPLE[syl] ?? syl;

      if (mode === 0) {
        return buildFusionQuestion(cUpper, v, 4, MID_CONS);
      }

      if (mode === 1) {
        return {
          key: `v${syl}`,
          kind: 'text',
          text: '¿Qué vocal completa la sílaba?',
          say: `Queremos decir la sílaba ${sylSay}, como en ${example}. Ya tenemos la ${cAudio.name}. ¿Qué vocal le falta?`,
          explain: `Escucha el final de la sílaba ${sylSay}, igual que en ${example}. ¿Termina en a, e, i, o, u?`,
          vis: {
            type: 'syllable-mix',
            left: cLower,
            right: '?',
            result: syl,
            sayLeft: cAudio.tap,
            sayResult: `la sílaba ${sylSay}, como en ${example}`
          },
          mk: (ex) => letOpts(v, 4, LOW_VOWELS, ex),
          ans: v,
          sayAns: `la vocal ${vSay}`,
          okVis: {
            type: 'syllable-mix',
            left: cLower,
            right: v,
            result: syl,
            sayLeft: cAudio.tap,
            sayRight: `la vocal ${vSay}`,
            sayResult: syllableOptionCue(syl)
          },
          okSay: `¡Eso es! La ${cAudio.name} con la vocal ${vSay} dice: ${sylSay}, como en ${example}.`
        };
      }

      const consLowers = MID_CONS.map((x) => x.toLowerCase());
      return {
        key: `c${syl}`,
        kind: 'text',
        text: '¿Qué letra completa la sílaba?',
        say: `Queremos decir la sílaba ${sylSay}, como en ${example}. Ya tenemos la vocal ${vSay}. ¿Qué letra va al principio?`,
        explain: `Escucha cómo empieza la sílaba ${sylSay}, igual que en ${example}. Toca la bocina de cada letra para ayudarte.`,
        vis: {
          type: 'syllable-mix',
          left: '?',
          right: v,
          result: syl,
          sayRight: `la vocal ${vSay}`,
          sayResult: `la sílaba ${sylSay}, como en ${example}`
        },
        mk: (ex) => letOpts(cLower, 4, consLowers, ex),
        ans: cLower,
        sayAns: `la letra ${cAudio.name}`,
        okVis: {
          type: 'syllable-mix',
          left: cLower,
          right: v,
          result: syl,
          sayLeft: cAudio.tap,
          sayRight: `la vocal ${vSay}`,
          sayResult: syllableOptionCue(syl)
        },
        okSay: `¡Genial! La ${cAudio.name} con la vocal ${vSay} dice: ${sylSay}, como en ${example}.`
      };
    }

    const mode = rand(0, 2);
    if (mode === 0) {
      return buildFusionQuestion(pick(ALL_CONS), pick(LOW_VOWELS), 4, ALL_CONS);
    }

    const entry = pick(SYLLABLE_WORDS);
    const cUpper = entry.syl[0]!.toUpperCase();
    const vLower = entry.syl[1]!;
    const sylSay = syllableSpeak(entry.syl);
    const pool = syllableDistractorPool(cUpper, vLower, ALL_CONS);
    return {
      key: `w${entry.word}`,
      kind: 'text',
      text: '¿Con qué sílaba empieza?',
      say: `Mira el dibujo: ${entry.word}. Escucha en pedacitos: ${entry.parts}. ¿Con qué sílaba empieza ${entry.word}?`,
      explain: `Aplaude conmigo: ${entry.parts}. Toca el dibujo para repetirlo despacito y elige el primer pedacito.`,
      vis: {
        type: 'word',
        emoji: entry.emoji,
        masked: `__${entry.rest}`,
        sayWord: entry.word,
        sayParts: entry.parts
      },
      mk: (ex) => letOpts(entry.syl, 4, pool, ex),
      ans: entry.syl,
      sayAns: syllableOptionCue(entry.syl),
      okVis: {
        type: 'word',
        emoji: entry.emoji,
        masked: entry.word,
        sayWord: entry.word,
        sayParts: entry.parts
      },
      okSay: `¡Sí! ${entry.word} empieza con la sílaba ${sylSay}.`
    };
  }
};
