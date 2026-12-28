import { VOWELS } from '../i18n/es-419';
import { firstLetterEs } from '../core/utils';

export type WordEntry = readonly [word: string, emoji: string];

export const WORDS: readonly WordEntry[] = [
  ['abeja', '🐝'],
  ['árbol', '🌳'],
  ['avión', '✈️'],
  ['anillo', '💍'],
  ['barco', '⛵'],
  ['ballena', '🐋'],
  ['casa', '🏠'],
  ['caracol', '🐌'],
  ['dado', '🎲'],
  ['dinosaurio', '🦕'],
  ['elefante', '🐘'],
  ['estrella', '⭐'],
  ['escoba', '🧹'],
  ['foca', '🦭'],
  ['flor', '🌸'],
  ['gato', '🐱'],
  ['globo', '🎈'],
  ['helado', '🍦'],
  ['hongo', '🍄'],
  ['isla', '🏝️'],
  ['iguana', '🦎'],
  ['imán', '🧲'],
  ['jirafa', '🦒'],
  ['kiwi', '🥝'],
  ['león', '🦁'],
  ['luna', '🌙'],
  ['mono', '🐒'],
  ['manzana', '🍎'],
  ['nube', '☁️'],
  ['nariz', '👃'],
  ['ñandú', '🦤'],
  ['oso', '🐻'],
  ['oveja', '🐑'],
  ['ojo', '👁️'],
  ['pato', '🦆'],
  ['pelota', '⚽'],
  ['queso', '🧀'],
  ['ratón', '🐭'],
  ['regalo', '🎁'],
  ['sol', '☀️'],
  ['sandía', '🍉'],
  ['tortuga', '🐢'],
  ['tren', '🚂'],
  ['uvas', '🍇'],
  ['unicornio', '🦄'],
  ['vaca', '🐮'],
  ['wafle', '🧇'],
  ['yoyo', '🪀'],
  ['zapato', '👟'],
  ['zanahoria', '🥕']
];

export const VOWEL_WORDS: readonly WordEntry[] = WORDS.filter(([w]) =>
  (VOWELS as readonly string[]).includes(firstLetterEs(w))
);

export const COUNTING_EMOJIS = [
  '🍎',
  '⭐',
  '🐟',
  '🎈',
  '🐶',
  '🌸',
  '🍓',
  '⚽',
  '🚗',
  '🐥',
  '🍪',
  '🦋'
] as const;

export const COUNTING_NAMES: Record<
  (typeof COUNTING_EMOJIS)[number],
  { singular: string; plural: string; fem: boolean }
> = {
  '🍎': { singular: 'manzana', plural: 'manzanas', fem: true },
  '⭐': { singular: 'estrella', plural: 'estrellas', fem: true },
  '🐟': { singular: 'pececito', plural: 'pececitos', fem: false },
  '🎈': { singular: 'globo', plural: 'globos', fem: false },
  '🐶': { singular: 'perrito', plural: 'perritos', fem: false },
  '🌸': { singular: 'flor', plural: 'flores', fem: true },
  '🍓': { singular: 'fresa', plural: 'fresas', fem: true },
  '⚽': { singular: 'pelota', plural: 'pelotas', fem: true },
  '🚗': { singular: 'carrito', plural: 'carritos', fem: false },
  '🐥': { singular: 'pollito', plural: 'pollitos', fem: false },
  '🍪': { singular: 'galleta', plural: 'galletas', fem: true },
  '🦋': { singular: 'mariposa', plural: 'mariposas', fem: true }
};

export function countLabelEs(emoji: string, n: number): string {
  const info = COUNTING_NAMES[emoji as (typeof COUNTING_EMOJIS)[number]];
  if (!info) return n === 1 ? 'cosita' : 'cositas';
  return n === 1 ? info.singular : info.plural;
}

export function countHowManyEs(emoji: string): string {
  const info = COUNTING_NAMES[emoji as (typeof COUNTING_EMOJIS)[number]];
  if (!info) return '¿Cuántos hay?';
  return info.fem ? `¿Cuántas ${info.plural} hay?` : `¿Cuántos ${info.plural} hay?`;
}

export function countIsFem(emoji: string): boolean {
  return COUNTING_NAMES[emoji as (typeof COUNTING_EMOJIS)[number]]?.fem ?? false;
}

