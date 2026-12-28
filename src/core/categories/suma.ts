import type { CategoryPlugin } from '../types';
import { COUNTING_EMOJIS, countLabelEs } from '../../data/words';
import { numOpts, opRanges, pick, rand } from '../utils';

export const sumaPlugin: CategoryPlugin = {
  id: 'suma',
  name: 'Sumar',
  glyph: '2+3',
  color: '#22b36a',
  levels: (maxNum) => opRanges(maxNum).map((x) => `Sumas hasta ${x}`),
  generate(level, maxNum) {
    const ranges = opRanges(maxNum);
    const cap = ranges[Math.min(level, ranges.length - 1)] ?? 5;
    const lo = level ? 0 : 1;
    const a = rand(lo, cap - 1);
    const b = rand(lo, Math.max(lo, cap - a));
    const s = a + b;
    const emoji = pick(COUNTING_EMOJIS);
    const equation = `${a} + ${b} = ?`;
    const solvedEq = `${a} + ${b} = ${s}`;
    const nameA = countLabelEs(emoji, a);
    const nameB = countLabelEs(emoji, b);
    const explainZero =
      a === 0 || b === 0
        ? '¡Ojo! Sumar cero es no agregar nada. Cuenta los dibujitos que ya están.'
        : `Toca todos los dibujitos uno por uno con tu dedito: primero los ${a} y luego los ${b} más. ¡Juntos son la respuesta!`;

    return {
      key: `${a}+${b}`,
      kind: 'text',
      text: '¿Cuánto es?',
      say: `Tienes ${a} ${nameA} y llegan ${b} ${nameB} más. ¿Cuántos hay en total?`,
      explain: explainZero,
      vis: s <= 20 ? { type: 'sum', emoji, a, b, equation } : { type: 'equation', text: equation },
      okVis: s <= 20 ? { type: 'sum', emoji, a, b, equation: solvedEq } : { type: 'equation', text: solvedEq },
      okSay: `¡Exacto! ${a} más ${b} son ${s}.`,
      mk: (ex) => numOpts(s, level ? 4 : 3, 0, cap + 5, ex),
      ans: s
    };
  }
};
