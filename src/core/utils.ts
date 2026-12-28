export const rand = (a: number, b: number): number =>
  a + Math.floor(Math.random() * (b - a + 1));

export const pick = <T>(arr: readonly T[]): T => {
  if (arr.length === 0) throw new Error('Empty array');
  return arr[Math.floor(Math.random() * arr.length)]!;
};

export const shuffle = <T>(arr: readonly T[]): T[] => {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
};

/** Preserva Ñ/ñ y remueve tildes de vocales para extraer la primera letra en español. */
export function firstLetterEs(word: string): string {
  const ch = word.charAt(0).toUpperCase();
  if (ch === 'Ñ') return 'Ñ';
  return ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export const capitalize = (s: string): string =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

export function numOpts(
  ans: number,
  n: number,
  lo: number,
  hi: number,
  ex?: Set<string>
): number[] {
  const excluded = ex ?? new Set<string>();
  const s = new Set<number>([ans]);
  let span = Math.max(3, Math.ceil(ans * 0.15));
  let guard = 0;

  while (s.size < n && guard++ < 400) {
    const v = ans + rand(-span, span);
    if (v >= lo && v <= hi && !excluded.has(String(v))) s.add(v);
    if (guard % 40 === 0) span++;
  }

  let v = lo;
  while (s.size < n && v <= hi + 50) {
    if (!excluded.has(String(v))) s.add(v);
    v++;
  }

  return shuffle([...s]);
}

export function letOpts<T extends string>(
  ans: T,
  n: number,
  pool: readonly T[],
  ex?: Set<string>
): T[] {
  const excluded = ex ?? new Set<string>();
  const free = [...new Set(pool)].filter((x) => x !== ans && !excluded.has(x));
  return shuffle([ans, ...shuffle(free).slice(0, Math.max(1, n - 1))]);
}

export const numRanges = (maxNum: number): number[] => {
  if (maxNum <= 100) return [maxNum];
  const r = [100, 1000, 10000, 100000].filter((x) => x < maxNum);
  r.push(maxNum);
  return r;
};

export const opRanges = (maxNum: number): number[] => {
  const m = Math.max(10, maxNum);
  return [5, 10, 20, 50, 100, 1000].filter((x) => x <= m);
};
