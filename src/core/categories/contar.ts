import type { CategoryPlugin } from '../types';
import { COUNTING_EMOJIS, countHowManyEs, countLabelEs } from '../../data/words';
import { numOpts, pick, rand } from '../utils';

export const contarPlugin: CategoryPlugin = {
  id: 'contar',
  name: 'Contar',
  glyph: '●●●',
  color: '#ff6fae',
  levels: () => ['Contar hasta 5', 'Contar hasta 10', 'Contar hasta 20'],
  generate(level) {
    const max = [5, 10, 20][level] ?? 5;
    const n = rand(1, max);
    const emoji = pick(COUNTING_EMOJIS);
    const ask = countHowManyEs(emoji);
    const label = countLabelEs(emoji, n);
    return {
      key: `c${n}${emoji}`,
      kind: 'text',
      text: ask,
      say: `${ask} Toca cada dibujo con tu dedito para contar.`,
      explain: `Toca cada dibujito uno por uno: uno, dos, tres... El último número que dices es la respuesta.`,
      vis: { type: 'pile', emoji, count: n },
      okVis: { type: 'pile', emoji, count: n, equation: `${n} ${label}` },
      okSay: `¡Sí! Hay ${n} ${label}.`,
      mk: (ex) => numOpts(n, level ? 4 : 3, 1, max + 3, ex),
      ans: n
    };
  }
};
