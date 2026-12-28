import type { CategoryPlugin } from '../types';
import { COUNTING_EMOJIS, countLabelEs } from '../../data/words';
import { numOpts, opRanges, pick, rand } from '../utils';

export const restaPlugin: CategoryPlugin = {
  id: 'resta',
  name: 'Restar',
  glyph: '5−2',
  color: '#f2544e',
  levels: (maxNum) => opRanges(maxNum).map((x) => `Restas desde ${x}`),
  generate(level, maxNum) {
    const ranges = opRanges(maxNum);
    const cap = ranges[Math.min(level, ranges.length - 1)] ?? 5;
    const a = rand(level ? 1 : 2, cap);
    const b = rand(level ? 0 : 1, level ? a : a - 1);
    const left = a - b;
    const emoji = pick(COUNTING_EMOJIS);
    const equation = `${a} − ${b} = ?`;
    const solvedEq = `${a} − ${b} = ${left}`;
    const nameA = countLabelEs(emoji, a);
    const explain =
      b === 0
        ? '¡Truco! No se fue ninguno, todos siguen ahí. Tócalos con tu dedito y cuéntalos.'
        : left === 0
          ? 'Se fueron todos con la equis. Cuando no queda ninguno, el número es cero.'
          : 'Los dibujitos que tienen una equis ya se fueron. Toca solo los que quedaron limpiecitos para contarlos.';

    return {
      key: `${a}-${b}`,
      kind: 'text',
      text: '¿Cuántos quedan?',
      say:
        b === 0
          ? `Tenías ${a} ${nameA} y no se fue ninguno. ¿Cuántos quedan?`
          : `Tenías ${a} ${nameA} y se van ${b}. ¿Cuántos quedan?`,
      explain,
      vis:
        a <= 20
          ? { type: 'pile', emoji, count: a, goneFrom: left, equation }
          : { type: 'equation', text: equation },
      okVis:
        a <= 20
          ? { type: 'pile', emoji, count: a, goneFrom: left, equation: solvedEq }
          : { type: 'equation', text: solvedEq },
      okSay: `¡Muy bien! ${a} menos ${b} quedan ${left}.`,
      mk: (ex) => numOpts(left, level ? 4 : 3, 0, cap, ex),
      ans: left
    };
  }
};
