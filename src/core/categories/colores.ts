import type { CategoryPlugin } from '../types';
import {
  COLOR_HEX,
  COLOR_MIX_QUESTIONS,
  COLOR_NAMES,
  COLOR_OBJECTS,
  COLOR_PAIRS
} from '../../data/colors';
import { capitalize, letOpts, pick, rand } from '../utils';

export const coloresPlugin: CategoryPlugin = {
  id: 'colores',
  name: 'Colores',
  glyph: '',
  color:
    'linear-gradient(135deg,#e53935,#fb8c00 25%,#fdd835 45%,#43a047 65%,#1e66d0 85%,#8e24aa)',
  levels: () => [
    'Conocer los colores',
    'Colores de las cosas',
    'Mezclar dos colores',
    '¿Qué colores mezclo?'
  ],
  generate(level) {
    const type = rand(0, level);
    const k = level ? 4 : 3;

    if (type === 0) {
      const c = pick(COLOR_NAMES);
      return {
        key: `c${c}`,
        kind: 'color',
        text: `Toca el color: ${c}`,
        say: `Toca la mancha de pintura de color ${c}.`,
        explain: `Mira bien todas las manchas de pintura de abajo y toca la que es de color ${c}.`,
        vis: { type: 'none' },
        okVis: { type: 'color-target', hex: COLOR_HEX[c], label: c },
        okSay: `¡Sí! Ese es el color ${c}.`,
        mk: (ex) => letOpts(c, k, COLOR_NAMES, ex),
        ans: c,
        sayAns: c,
        showAns: c
      };
    }

    if (type === 1) {
      const [name, emoji, color, art] = pick(COLOR_OBJECTS);
      const plural = /s$/.test(art);
      const prompt = `¿De qué color ${plural ? 'son' : 'es'} ${art} ${name}?`;
      return {
        key: `o${name}`,
        kind: 'color',
        text: prompt,
        say: prompt,
        explain: `Mira el dibujito de ${art} ${name}. ¿Cuál mancha de pintura tiene ese mismo color?`,
        vis: { type: 'picture', emoji },
        okVis: { type: 'color-target', hex: COLOR_HEX[color], label: color },
        okSay: `¡Sí! ${capitalize(art)} ${name} ${plural ? 'son' : 'es'} de color ${color}.`,
        mk: (ex) => letOpts(color, k, COLOR_NAMES, ex),
        ans: color,
        sayAns: color,
        showAns: color
      };
    }

    const [a, b, r] = pick(COLOR_MIX_QUESTIONS);
    const okVis = {
      type: 'color-mix' as const,
      aHex: COLOR_HEX[a],
      bHex: COLOR_HEX[b],
      rHex: COLOR_HEX[r],
      label: `${a} + ${b} = ${r}`
    };

    if (type === 2) {
      return {
        key: `x${a}${b}`,
        kind: 'color',
        text: '¿Qué color sale al mezclar?',
        say: `Si mezclamos pintura ${a} con pintura ${b}, ¿qué color nuevo nace?`,
        explain: `Imagina que revuelves pintura ${a} y pintura ${b} en un vasito. ¿Qué color se forma?`,
        vis: {
          type: 'color-mix',
          aHex: COLOR_HEX[a],
          bHex: COLOR_HEX[b],
          rHex: null,
          label: `${a} + ${b} = ?`
        },
        okVis,
        okSay: `¡Qué magia! ${capitalize(a)} y ${b} hacen ${r}.`,
        mk: (ex) =>
          letOpts(
            r,
            k,
            COLOR_NAMES.filter((x) => x !== a && x !== b),
            ex
          ),
        ans: r,
        sayAns: r,
        showAns: r
      };
    }

    return {
      key: `r${r}`,
      kind: 'pair',
      text: `¿Qué colores mezclo para hacer ${r}?`,
      say: `¿Qué dos pinturas revuelvo para hacer el color ${r}?`,
      explain: `Mira el color ${r} de arriba. Abajo hay parejas de pinturas: toca las dos que se juntan para hacerlo.`,
      vis: { type: 'color-target', hex: COLOR_HEX[r], label: r },
      okVis,
      okSay: `¡Muy bien! ${capitalize(a)} y ${b} hacen ${r}.`,
      mk: (ex) => letOpts(`${a}+${b}`, 3, COLOR_PAIRS, ex),
      ans: `${a}+${b}`,
      sayAns: `${a} y ${b}`,
      showAns: `${a} y ${b}`
    };
  }
};
