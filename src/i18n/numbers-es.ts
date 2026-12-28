const U = [
  'cero',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiuno',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve'
];

const T = [
  '',
  '',
  '',
  'treinta',
  'cuarenta',
  'cincuenta',
  'sesenta',
  'setenta',
  'ochenta',
  'noventa'
];

const H = [
  '',
  'ciento',
  'doscientos',
  'trescientos',
  'cuatrocientos',
  'quinientos',
  'seiscientos',
  'setecientos',
  'ochocientos',
  'novecientos'
];

const w99 = (n: number): string =>
  n < 30
    ? (U[n] ?? '')
    : `${T[Math.floor(n / 10)] ?? ''}${n % 10 ? ` y ${U[n % 10] ?? ''}` : ''}`;

const w999 = (n: number): string => {
  if (n === 100) return 'cien';
  const h = Math.floor(n / 100);
  const r = n % 100;
  return [h ? (H[h] ?? '') : '', r || !h ? w99(r) : ''].filter(Boolean).join(' ');
};

export function numberToWordsEs(n: number): string {
  const num = Math.max(0, Math.floor(n));
  if (num < 1000) return w999(num);
  const k = Math.floor(num / 1000);
  const r = num % 1000;
  const kw =
    k === 1
      ? 'mil'
      : `${w999(k).replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un')} mil`;
  return r ? `${kw} ${w999(r)}` : kw;
}
