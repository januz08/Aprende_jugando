import type { CategoryPlugin } from '../types';
import { ABC, LETTER_NAMES, VOWELS, VOWEL_CUES } from '../../i18n/es-419';
import { VOWEL_WORDS } from '../../data/words';
import { firstLetterEs, letOpts, pick, rand } from '../utils';

const pairCase = (ch: string): string => `${ch} - ${ch.toLowerCase()}`;

export const vocalesPlugin: CategoryPlugin = {
  id: 'vocales',
  name: 'Vocales',
  glyph: 'A - a',
  color: '#ff9214',
  levels: () => ['Reconocer vocales', 'Mayúsculas y minúsculas', 'Primera vocal de palabras'],
  generate(level) {
    const type = rand(0, level);
    if (type === 0) {
      if (Math.random() < 0.5) {
        const V = pick(VOWELS);
        const paired = pairCase(V);
        const name = LETTER_NAMES[V] ?? V;
        return {
          key: `u${V}`,
          kind: 'text',
          text: `Toca la vocal: ${paired}`,
          say: `Toca la vocal ${name}.`,
          explain: `${VOWEL_CUES[V] ?? V}. Busca ese dibujito de la vocal ${name} y tócalo.`,
          vis: { type: 'none' },
          okVis: { type: 'glyph', value: paired },
          okSay: `¡Sí! Esa es la vocal ${name}.`,
          mk: (ex) => letOpts(paired, 3, VOWELS.map(pairCase), ex),
          ans: paired,
          sayAns: name
        };
      }
      const V = pick(VOWELS);
      const paired = pairCase(V);
      const name = LETTER_NAMES[V] ?? V;
      const cons = ABC.filter((x) => !(VOWELS as readonly string[]).includes(x)).map(pairCase);
      return {
        key: `v${V}`,
        kind: 'text',
        text: '¿Cuál es una vocal?',
        say: '¿Cuál de estas letras es una de las cinco vocales?',
        explain: 'Las vocales son cinco amigas que cantan: a, e, i, o, u. Míralas arriba y toca la que sea igualita abajo.',
        vis: { type: 'equation', text: 'A - a · E - e · I - i · O - o · U - u' },
        okVis: { type: 'glyph', value: paired },
        okSay: `¡Bravo! La ${name} es una vocal.`,
        mk: (ex) => letOpts(paired, 3, [...cons, paired], ex),
        ans: paired,
        sayAns: name
      };
    }

    if (type === 1) {
      const V = pick(VOWELS);
      const name = LETTER_NAMES[V] ?? V;
      return {
        key: `m${V}`,
        kind: 'text',
        text: '¿Cuál es su minúscula?',
        say: `Esta es la vocal ${name} grandota. ¿Cuál es su hermanita chiquita?`,
        explain: `Esta es la ${name} grande. ${VOWEL_CUES[V] ?? V}. Busca abajo su hermanita chiquita.`,
        vis: { type: 'glyph', value: V },
        mk: (ex) => letOpts(V.toLowerCase(), 4, VOWELS.map((x) => x.toLowerCase()), ex),
        ans: V.toLowerCase(),
        sayAns: name,
        okVis: { type: 'glyph', value: pairCase(V) },
        okSay: `¡Sí! La grande y la chiquita son la vocal ${name}.`
      };
    }

    const [word, emoji] = pick(VOWEL_WORDS);
    const V = firstLetterEs(word);
    const paired = pairCase(V);
    const name = LETTER_NAMES[V] ?? V;
    return {
      key: `w${word}`,
      kind: 'text',
      text: '¿Con qué vocal empieza?',
      say: `Mira el dibujo: ${word}. ¿Con qué vocal empieza ${word}?`,
      explain: `Di en voz alta conmigo: ${word}. Alarga el primer sonido... ¿haces boca de a, e, i, o, o u?`,
      vis: { type: 'word', emoji, masked: `_${word.slice(1)}` },
      okVis: { type: 'word', emoji, masked: word },
      okSay: `¡Muy bien! ${word} empieza con la vocal ${name}.`,
      mk: (ex) => letOpts(paired, 4, VOWELS.map(pairCase), ex),
      ans: paired,
      sayAns: name
    };
  }
};
