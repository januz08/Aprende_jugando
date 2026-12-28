import type { CategoryPlugin } from '../types';
import { numberToWordsEs } from '../../i18n/numbers-es';
import { numOpts, numRanges, rand, shuffle } from '../utils';

export const numerosPlugin: CategoryPlugin = {
  id: 'numeros',
  name: 'Números',
  glyph: '123',
  color: '#4d8dff',
  levels: (maxNum) => {
    const ranges = numRanges(maxNum);
    if (ranges.length === 1) {
      const m = ranges[0]!.toLocaleString('es-MX');
      return [`Del 0 al ${m}`, `Del 0 al ${m} · Reto`, `Del 0 al ${m} · Experto`];
    }
    return ranges.map((x) => `Del 0 al ${x.toLocaleString('es-MX')}`);
  },
  generate(level, maxNum) {
    const ranges = numRanges(maxNum);
    const max =
      ranges.length === 1 ? ranges[0]! : (ranges[Math.min(level, ranges.length - 1)] ?? maxNum);
    const type = rand(0, 2);
    const k = level ? 4 : 3;

    if (type === 0) {
      const n = rand(0, max);
      return {
        key: `t${n}`,
        kind: 'text',
        text: `Toca el número: ${numberToWordsEs(n)}`,
        say: `Toca el número ${n}.`,
        explain: `Escucha despacito: ${numberToWordsEs(n)}. Busca ese dibujito de número abajo y tócalo con tu dedito.`,
        vis: { type: 'none' },
        okVis: { type: 'glyph', value: String(n) },
        okSay: `¡Sí! Ese es el número ${n}.`,
        mk: (ex) => numOpts(n, k, 0, max, ex),
        ans: n
      };
    }

    if (type === 1) {
      const a = rand(0, max - 2);
      return {
        key: `s${a}`,
        kind: 'text',
        text: '¿Qué número sigue?',
        say: `Contamos juntos: ${a}, ${a + 1}... ¿qué número sigue?`,
        explain: `Di en voz alta conmigo: ${a}... ${a + 1}... ¿Cuál viene pegadito después?`,
        vis: { type: 'sequence', items: [String(a), String(a + 1), '?'] },
        okVis: {
          type: 'sequence',
          items: [String(a), String(a + 1), '?'],
          answerIndex: 2,
          answerLabel: String(a + 2)
        },
        okSay: `¡Sí! Después del ${a + 1} sigue el ${a + 2}.`,
        mk: (ex) => numOpts(a + 2, k, 0, max, ex),
        ans: a + 2
      };
    }

    const compareCount = level >= 2 ? 4 : level === 1 ? 3 : 2;
    let set: Set<number>;
    do {
      set = new Set();
      while (set.size < compareCount) set.add(rand(0, max));
    } while (Math.max(...set) < 4);

    const arr = [...set];
    const m = Math.max(...arr);
    const targetLen = arr.length;

    return {
      key: `g${arr.slice().sort((x, y) => x - y).join('-')}`,
      kind: 'text',
      text: '¿Cuál es el número más grande?',
      say: 'Mira los números y toca el más grande, el que vale más.',
      explain: 'El más grande es como tener muchos dulces. ¿Cuál número tiene más cosas? Ese es el ganador.',
      vis: { type: 'none' },
      okVis: { type: 'glyph', value: String(m) },
      okSay: `¡Muy bien! El número más grande es el ${m}.`,
      mk: (ex) => {
        if (!ex) return shuffle(arr);
        const o = new Set<number>([m]);
        let g = 0;
        while (o.size < targetLen && g++ < 200) {
          const v = rand(0, m - 1);
          if (!ex.has(String(v))) o.add(v);
        }
        for (const v of arr) {
          if (o.size < 2 && !ex.has(String(v))) o.add(v);
        }
        let f = 0;
        while (o.size < 2 && f <= max) {
          if (!ex.has(String(f))) o.add(f);
          f++;
        }
        return shuffle([...o]);
      },
      ans: m
    };
  }
};
