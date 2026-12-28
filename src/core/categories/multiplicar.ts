import type { CategoryPlugin } from '../types';
import { COUNTING_EMOJIS, countLabelEs } from '../../data/words';
import { numOpts, pick, rand } from '../utils';

export const multiplicarPlugin: CategoryPlugin = {
  id: 'multi',
  name: 'Multiplicar',
  glyph: '3×2',
  color: '#00a3b0',
  levels: () => ['Tablas del 1 y 2', 'Tablas del 1 al 5', 'Tablas del 1 al 10'],
  generate(level) {
    const maxA = [2, 5, 10][level] ?? 2;
    const a = rand(1, maxA);
    const b = rand(1, level ? 10 : 5);
    const p = a * b;
    const emoji = pick(COUNTING_EMOJIS);
    const equation = `${a} × ${b} = ?`;
    const solvedEq = `${a} × ${b} = ${p}`;
    const itemName = countLabelEs(emoji, b);

    return {
      key: `${a}x${b}`,
      kind: 'text',
      text: '¿Cuánto es?',
      say: `${a} por ${b}. Hay ${a} ${a === 1 ? 'cajita' : 'cajitas'} con ${b} ${itemName} en cada una. ¿Cuántos hay en total?`,
      explain: `Mira cada cajita punteada. Toca todos los dibujitos uno por uno y cuéntalos juntos hasta llegar al final.`,
      vis:
        p <= 30
          ? { type: 'multi', emoji, groups: a, perGroup: b, equation }
          : { type: 'equation', text: equation },
      okVis:
        p <= 30
          ? { type: 'multi', emoji, groups: a, perGroup: b, equation: solvedEq }
          : { type: 'equation', text: solvedEq },
      okSay: `¡Genial! ${a} grupos de ${b} son ${p}.`,
      mk: (ex) => numOpts(p, level ? 4 : 3, 0, p + 12, ex),
      ans: p
    };
  }
};
