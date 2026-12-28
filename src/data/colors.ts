export const COLOR_HEX = {
  rojo: '#e53935',
  amarillo: '#fdd835',
  azul: '#1e66d0',
  verde: '#43a047',
  naranja: '#fb8c00',
  morado: '#8e24aa',
  rosado: '#f48fb1',
  café: '#795548',
  blanco: '#ffffff',
  negro: '#212121',
  gris: '#9e9e9e',
  celeste: '#81d4fa'
} as const;

export type ColorName = keyof typeof COLOR_HEX;
export const COLOR_NAMES = Object.keys(COLOR_HEX) as ColorName[];

export const COLOR_MIX_QUESTIONS: readonly [ColorName, ColorName, ColorName][] = [
  ['rojo', 'amarillo', 'naranja'],
  ['azul', 'amarillo', 'verde'],
  ['rojo', 'azul', 'morado'],
  ['rojo', 'blanco', 'rosado'],
  ['negro', 'blanco', 'gris'],
  ['azul', 'blanco', 'celeste'],
  ['rojo', 'verde', 'café']
];

export const COLOR_PAIRS = COLOR_MIX_QUESTIONS.map(([a, b]) => `${a}+${b}`);

export const COLOR_OBJECTS: readonly [
  name: string,
  emoji: string,
  color: ColorName,
  art: string
][] = [
  ['fresa', '🍓', 'rojo', 'la'],
  ['tomate', '🍅', 'rojo', 'el'],
  ['corazón', '❤️', 'rojo', 'el'],
  ['pollito', '🐥', 'amarillo', 'el'],
  ['plátano', '🍌', 'amarillo', 'el'],
  ['sol', '☀️', 'amarillo', 'el'],
  ['rana', '🐸', 'verde', 'la'],
  ['brócoli', '🥦', 'verde', 'el'],
  ['naranja', '🍊', 'naranja', 'la'],
  ['zanahoria', '🥕', 'naranja', 'la'],
  ['uvas', '🍇', 'morado', 'las'],
  ['paraguas', '☂️', 'morado', 'el'],
  ['cerdito', '🐷', 'rosado', 'el'],
  ['oso', '🐻', 'café', 'el'],
  ['chocolate', '🍫', 'café', 'el'],
  ['nube', '☁️', 'blanco', 'la'],
  ['leche', '🥛', 'blanco', 'la'],
  ['elefante', '🐘', 'gris', 'el'],
  ['gota de agua', '💧', 'azul', 'la'],
  ['ballena', '🐳', 'azul', 'la']
];

export const LAB_POTS = ['rojo', 'amarillo', 'azul', 'verde', 'blanco', 'negro'] as const;
export type LabPot = (typeof LAB_POTS)[number];

export interface LabMix {
  name: string;
  hex: string;
}

export const labPairKey = (a: string, b: string): string => [a, b].sort().join('+');

const RAW_LAB_MIXES: readonly [LabPot, LabPot, string, string][] = [
  ['rojo', 'amarillo', 'naranja', '#fb8c00'],
  ['rojo', 'azul', 'morado', '#8e24aa'],
  ['amarillo', 'azul', 'verde', '#43a047'],
  ['rojo', 'blanco', 'rosado', '#f48fb1'],
  ['amarillo', 'blanco', 'amarillo clarito', '#fff59d'],
  ['azul', 'blanco', 'celeste', '#81d4fa'],
  ['rojo', 'negro', 'rojo oscuro', '#8b1a1a'],
  ['amarillo', 'negro', 'verde oliva', '#827717'],
  ['azul', 'negro', 'azul marino', '#0d2a5c'],
  ['blanco', 'negro', 'gris', '#9e9e9e'],
  ['verde', 'rojo', 'café', '#795548'],
  ['verde', 'amarillo', 'verde limón', '#c0ca33'],
  ['verde', 'azul', 'turquesa', '#00897b'],
  ['verde', 'blanco', 'verde clarito', '#a5d6a7'],
  ['verde', 'negro', 'verde oscuro', '#1b5e20']
];

export const LAB_MIXES: Record<string, LabMix> = Object.fromEntries(
  RAW_LAB_MIXES.map(([a, b, name, hex]) => [labPairKey(a, b), { name, hex }])
);
