import type { CategoryPlugin } from '../types';
import { ABC, LETTER_NAMES, LETTER_SOUNDS } from '../../i18n/es-419';
import { WORDS } from '../../data/words';
import { firstLetterEs, letOpts, pick, rand } from '../utils';

const pairCase = (ch: string): string => `${ch} - ${ch.toLowerCase()}`;

function startLetterHint(word: string, letter: string): string {
  if (letter === 'H') {
    return `¡Truco secreto! La palabra ${word} empieza con una letra calladita que no hace sonido: la hache.`;
  }
  if (letter === 'Q') {
    return `Escucha: ${word}. Suena fuerte como ka, pero en ${word} se escribe con la letra cu.`;
  }
  if (letter === 'C') {
    return `Di despacio: ${word}. Suena ${LETTER_SOUNDS.C}. Busca la grande y la chiquita juntas.`;
  }
  if (letter === 'Ñ') {
    return `Di despacio: ${word}. Suena eñe, la ene que lleva un sombrerito arriba.`;
  }
  if (letter === 'Z') {
    return `Di despacio: ${word}. Suena sss al principio, y en ${word} se escribe con zeta.`;
  }
  return `Di despacio: ${word}. Alarga el primer sonidito: ${LETTER_SOUNDS[letter] ?? letter}. ¡Toca esa letra!`;
}

export const letrasPlugin: CategoryPlugin = {
  id: 'letras',
  name: 'Letras',
  glyph: 'A - a',
  color: '#8f63f5',
  levels: () => ['Reconocer letras', 'Mayúsculas y minúsculas', 'Primera letra de palabras'],
  generate(level) {
    const type = rand(0, level);
    if (type === 0) {
      const L = pick(ABC);
      const paired = pairCase(L);
      const name = LETTER_NAMES[L] ?? L;
      return {
        key: `u${L}`,
        kind: 'text',
        text: `Toca la letra: ${name}`,
        say: `Toca la letra ${name}.`,
        explain: `Esta es la ${name}. Suena así: ${LETTER_SOUNDS[L] ?? L}. Busca la letra grande y su hermanita chiquita juntas.`,
        vis: { type: 'none' },
        okVis: { type: 'glyph', value: paired },
        okSay: `¡Sí! Esa es la letra ${name}.`,
        mk: (ex) => letOpts(paired, level ? 4 : 3, ABC.map(pairCase), ex),
        ans: paired,
        sayAns: name
      };
    }

    if (type === 1) {
      const L = pick(ABC);
      const name = LETTER_NAMES[L] ?? L;
      return {
        key: `m${L}`,
        kind: 'text',
        text: '¿Cuál es su minúscula?',
        say: `Mira la letra ${name} grandota. ¿Cuál es su hermanita chiquita?`,
        explain: `Arriba ves la ${name} grande. Suena: ${LETTER_SOUNDS[L] ?? L}. Busca abajo la misma letra pero en tamaño chiquito.`,
        vis: { type: 'glyph', value: L },
        mk: (ex) => letOpts(L.toLowerCase(), 4, ABC.map((x) => x.toLowerCase()), ex),
        ans: L.toLowerCase(),
        sayAns: name,
        okVis: { type: 'glyph', value: pairCase(L) },
        okSay: `¡Sí! La grande y la chiquita son la ${name}.`
      };
    }

    const [word, emoji] = pick(WORDS);
    const L = firstLetterEs(word);
    const paired = pairCase(L);
    const name = LETTER_NAMES[L] ?? L;
    return {
      key: `w${word}`,
      kind: 'text',
      text: '¿Con qué letra empieza?',
      say: `Mira el dibujo: ${word}. ¿Con qué letra empieza ${word}?`,
      explain: startLetterHint(word, L),
      vis: { type: 'word', emoji, masked: `_${word.slice(1)}` },
      okVis: { type: 'word', emoji, masked: word },
      okSay: `¡Muy bien! ${word} empieza con la letra ${name}.`,
      mk: (ex) => letOpts(paired, 4, ABC.map(pairCase), ex),
      ans: paired,
      sayAns: name
    };
  }
};
