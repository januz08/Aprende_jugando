import { describe, expect, it } from 'vitest';
import { PLAYABLE_CATEGORIES } from '../../src/core/categories';

describe('Generadores de preguntas (1,000 iteraciones por categoría y nivel)', () => {
  for (const plugin of PLAYABLE_CATEGORIES) {
    const lvls = plugin.levels(1000);
    for (let lvl = 0; lvl < lvls.length; lvl++) {
      it(`${plugin.id} nivel ${lvl}: invariantes válidas en 1,000 iteraciones`, () => {
        for (let i = 0; i < 1000; i++) {
          const q = plugin.generate(lvl, 1000);
          const opts = q.mk();

          expect(q.say.trim().length).toBeGreaterThan(0);
          expect(q.explain?.trim().length ?? 0).toBeGreaterThan(0);
          expect(opts.length).toBeGreaterThanOrEqual(2);
          const strs = opts.map(String);
          expect(strs).toContain(String(q.ans));
          expect(new Set(strs).size).toBe(strs.length);

          for (const o of opts) {
            if (typeof o === 'number') expect(o).toBeGreaterThanOrEqual(0);
          }

          const wrong = strs.find((s) => s !== String(q.ans));
          if (wrong) {
            const nextOpts = q.mk(new Set([wrong])).map(String);
            expect(nextOpts.length).toBeGreaterThanOrEqual(2);
            expect(nextOpts).toContain(String(q.ans));
            expect(nextOpts).not.toContain(wrong);
            expect(new Set(nextOpts).size).toBe(nextOpts.length);
          }
        }
      });
    }
  }

  it('vocales y letras presentan mayúsculas y minúsculas juntas con formato X - x', () => {
    const vocales = PLAYABLE_CATEGORIES.find((c) => c.id === 'vocales')!;
    const letras = PLAYABLE_CATEGORIES.find((c) => c.id === 'letras')!;

    for (let i = 0; i < 200; i++) {
      const q = vocales.generate(0, 1000);
      const opts = q.mk().map(String);
      for (const opt of opts) {
        expect(opt).toMatch(/^[A-ZÑ] - [a-zñ]$/);
      }
      if (q.key.startsWith('u')) {
        expect(q.text).toMatch(/^Toca la vocal: [AEIOU] - [aeiou]$/);
      } else {
        expect(q.vis).toEqual({
          type: 'equation',
          text: 'A - a · E - e · I - i · O - o · U - u'
        });
      }
    }

    for (let i = 0; i < 200; i++) {
      const q = vocales.generate(2, 1000);
      if (q.key.startsWith('w')) {
        const opts = q.mk().map(String);
        for (const opt of opts) {
          expect(opt).toMatch(/^[AEIOU] - [aeiou]$/);
        }
      }
    }

    for (let i = 0; i < 200; i++) {
      const q0 = letras.generate(0, 1000);
      for (const opt of q0.mk().map(String)) {
        expect(opt).toMatch(/^[A-ZÑ] - [a-zñ]$/);
      }

      const q2 = letras.generate(2, 1000);
      if (q2.key.startsWith('u') || q2.key.startsWith('w')) {
        for (const opt of q2.mk().map(String)) {
          expect(opt).toMatch(/^[A-ZÑ] - [a-zñ]$/);
        }
      }
    }
  });

  it('sílabas combina letras y vocales en todos los niveles', () => {
    const silabas = PLAYABLE_CATEGORIES.find((c) => c.id === 'silabas')!;
    expect(silabas).toBeDefined();

    for (let i = 0; i < 100; i++) {
      const q0 = silabas.generate(0, 100);
      expect(q0.vis.type).toBe('syllable-mix');
      expect(String(q0.ans)).toMatch(/^[a-z][aeiou]$/);

      const q1 = silabas.generate(1, 100);
      expect(q1.vis.type).toBe('syllable-mix');

      const q2 = silabas.generate(2, 100);
      expect(['syllable-mix', 'word']).toContain(q2.vis.type);
    }
  });

  it('números cubre del 0 al 100 desde el nivel inicial cuando maxNum es 100', () => {
    const numeros = PLAYABLE_CATEGORIES.find((c) => c.id === 'numeros')!;
    expect(numeros.levels(100)[0]).toBe('Del 0 al 100');

    const answers = new Set<number>();
    for (let i = 0; i < 300; i++) {
      const q = numeros.generate(0, 100);
      const ans = Number(q.ans);
      expect(ans).toBeGreaterThanOrEqual(0);
      expect(ans).toBeLessThanOrEqual(100);
      answers.add(ans);
    }
    expect(Math.max(...answers)).toBeGreaterThan(20);
  });
});
