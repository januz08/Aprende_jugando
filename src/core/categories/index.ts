import type { CategoryId, CategoryPlugin, PlayableCategoryId } from '../types';
import { contarPlugin } from './contar';
import { numerosPlugin } from './numeros';
import { letrasPlugin } from './letras';
import { vocalesPlugin } from './vocales';
import { silabasPlugin } from './silabas';
import { sumaPlugin } from './suma';
import { restaPlugin } from './resta';
import { multiplicarPlugin } from './multiplicar';
import { coloresPlugin } from './colores';

export const PLAYABLE_CATEGORIES: readonly CategoryPlugin[] = [
  contarPlugin,
  numerosPlugin,
  letrasPlugin,
  vocalesPlugin,
  silabasPlugin,
  sumaPlugin,
  restaPlugin,
  multiplicarPlugin,
  coloresPlugin
];

export const CATEGORY_MAP: Record<PlayableCategoryId, CategoryPlugin> = Object.fromEntries(
  PLAYABLE_CATEGORIES.map((c) => [c.id, c])
) as Record<PlayableCategoryId, CategoryPlugin>;

export const SURPRISE_META = {
  id: 'mezcla' as const,
  name: 'Sorpresa',
  glyph: '¿?',
  color: '#ffc93c',
  textColor: '#3a2a00'
};

export function categoryName(id: CategoryId): string {
  if (id === 'mezcla') return SURPRISE_META.name;
  return CATEGORY_MAP[id].name;
}

export function levelsOf(id: CategoryId, maxNum: number): string[] {
  if (id === 'mezcla') return ['Un poco de todo'];
  return CATEGORY_MAP[id].levels(maxNum);
}
