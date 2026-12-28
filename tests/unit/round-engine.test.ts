import { describe, expect, it } from 'vitest';
import {
  assignOptionColors,
  avoidRepeatedAnswerIndex,
  createRound,
  finalizeRound,
  generateQuestionForRound,
  reshuffleOptions,
  starsForScore
} from '../../src/core/round-engine';
import { createProfile } from '../../src/services/storage/schema';

describe('Motor de ronda, no repetición y nivel adaptativo', () => {
  it('calcula estrellas correctamente (3 con 8/8, 2 con 6-7, 1 en demás casos)', () => {
    expect(starsForScore(8, 8)).toBe(3);
    expect(starsForScore(7, 8)).toBe(2);
    expect(starsForScore(6, 8)).toBe(2);
    expect(starsForScore(5, 8)).toBe(1);
    expect(starsForScore(0, 8)).toBe(1);
  });

  it('sube de nivel con 7 u 8 aciertos y baja con 3 o menos', () => {
    const p = createProfile();
    const rUp = createRound('contar', 8);
    rUp.score = 7;
    finalizeRound(p, rUp);
    expect(p.stats.contar?.lvl).toBe(1);

    const rDown = createRound('contar', 8);
    rDown.score = 3;
    finalizeRound(p, rDown);
    expect(p.stats.contar?.lvl).toBe(0);
  });

  it('no repite preguntas dentro de una ronda de 8 y excluye errores al regenerar', () => {
    const p = createProfile();
    const r = createRound('letras', 8);
    const seenKeys = new Set<string>();

    for (let i = 0; i < 8; i++) {
      const q = generateQuestionForRound(p, r);
      expect(seenKeys.has(q.question.key)).toBe(false);
      seenKeys.add(q.question.key);

      const wrong = q.opts.find((o) => String(o) !== String(q.question.ans));
      if (wrong !== undefined) {
        q.excluded.add(String(wrong));
        const nextOpts = reshuffleOptions(q);
        expect(nextOpts.map(String)).not.toContain(String(wrong));
        expect(nextOpts.map(String)).toContain(String(q.question.ans));
      }
    }
  });

  it('asigna colores distintos por opción y nunca repite el color de la respuesta correcta', () => {
    const opts = [3, 7, 9, 12];
    let prevColor: string | null = null;
    for (let i = 0; i < 100; i++) {
      const colors = assignOptionColors(opts, 9, prevColor);
      expect(new Set(colors).size).toBe(opts.length);
      const ansColor = colors[opts.indexOf(9)]!;
      if (prevColor) {
        expect(ansColor).not.toBe(prevColor);
      }
      prevColor = ansColor;
    }
  });

  it('evita que la respuesta correcta quede en la misma posición consecutivamente', () => {
    const opts = [1, 2, 3, 4];
    for (let i = 0; i < 50; i++) {
      const next = avoidRepeatedAnswerIndex(opts, 2, [1]);
      expect(next.indexOf(2)).not.toBe(1);
    }
  });
});
