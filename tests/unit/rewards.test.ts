import { describe, expect, it } from 'vitest';
import {
  ACCESSORIES,
  STICKER_BADGES,
  computeStreakDays,
  getDailyMissions
} from '../../src/data/rewards';
import { createProfile } from '../../src/services/storage/schema';

describe('Sistema de misiones, rachas y premios', () => {
  it('calcula días consecutivos de racha correctamente', () => {
    const base = new Date('2026-12-17T12:00:00').getTime();
    const day = 24 * 60 * 60 * 1000;
    const hist = [
      { d: base - 2 * day, c: 'contar' as const, s: 7, t: 8, st: 2 as const },
      { d: base - day, c: 'vocales' as const, s: 8, t: 8, st: 3 as const },
      { d: base, c: 'suma' as const, s: 6, t: 8, st: 2 as const }
    ];
    expect(computeStreakDays(hist, base)).toBe(3);
  });

  it('evalúa misiones del día y desbloqueo de accesorios y medallas', () => {
    const now = new Date('2026-12-17T12:00:00').getTime();
    const profile = createProfile({
      name: 'Mateo',
      stars: 10,
      found: ['a', 'b', 'c', 'd', 'e'],
      stats: {
        vocales: { lvl: 0, rounds: 1, ans: 8, ok: 8, stars: 3, best: 8, seen: [] },
        letras: { lvl: 0, rounds: 1, ans: 8, ok: 8, stars: 3, best: 8, seen: [] }
      },
      hist: [
        { d: now, c: 'vocales', s: 8, t: 8, st: 3 },
        { d: now, c: 'letras', s: 7, t: 8, st: 2 }
      ]
    });

    const missions = getDailyMissions(profile, now);
    expect(missions).toHaveLength(4);
    expect(missions.filter((m) => m.done)).toHaveLength(3);
    expect(missions.find((m) => m.id === 'rounds4')?.done).toBe(false);

    const beret = ACCESSORIES.find((a) => a.id === 'beret')!;
    const glasses = ACCESSORIES.find((a) => a.id === 'glasses')!;
    const wizard = ACCESSORIES.find((a) => a.id === 'wizard')!;
    expect(ACCESSORIES).toHaveLength(14);
    expect(STICKER_BADGES).toHaveLength(13);
    expect(beret.isUnlocked(profile, 1)).toBe(true);
    expect(glasses.isUnlocked(profile, 1)).toBe(true);
    expect(wizard.isUnlocked(profile, 1)).toBe(false);

    const wordFriend = STICKER_BADGES.find((b) => b.id === 'word-friend')!;
    expect(wordFriend.isUnlocked(profile, 1)).toBe(true);
  });

  it('desbloquea nuevos disfraces y medallas con estrellas, mezclas y rondas', () => {
    const now = new Date('2026-12-17T12:00:00').getTime();
    const profile = createProfile({
      name: 'Valeria',
      stars: 50,
      found: Array.from({ length: 10 }, (_, i) => `mix-${i}`),
      stats: {
        contar: { lvl: 0, rounds: 2, ans: 16, ok: 16, stars: 6, best: 8, seen: [] },
        suma: { lvl: 0, rounds: 1, ans: 8, ok: 8, stars: 3, best: 8, seen: [] },
        numeros: { lvl: 3, rounds: 2, ans: 16, ok: 16, stars: 6, best: 8, seen: [] },
        silabas: { lvl: 1, rounds: 2, ans: 16, ok: 16, stars: 6, best: 8, seen: [] },
        multi: { lvl: 0, rounds: 1, ans: 8, ok: 8, stars: 3, best: 8, seen: [] },
        colores: { lvl: 0, rounds: 2, ans: 16, ok: 16, stars: 6, best: 8, seen: [] },
        mezcla: { lvl: 0, rounds: 2, ans: 16, ok: 16, stars: 6, best: 8, seen: [] }
      },
      hist: Array.from({ length: 5 }, (_, i) => ({
        d: now,
        c: (i % 2 === 0 ? 'numeros' : 'colores') as 'numeros' | 'colores',
        s: 8,
        t: 8,
        st: 3 as const
      }))
    });

    for (const id of ['headphones', 'pirate', 'chef', 'hero', 'dino', 'flower'] as const) {
      expect(ACCESSORIES.find((a) => a.id === id)?.isUnlocked(profile, 1)).toBe(true);
    }
    for (const id of [
      'syllable-reader',
      'numbers-100',
      'multi-star',
      'color-detect',
      'surprise-fan',
      'collector-25',
      'collector-50'
    ]) {
      expect(STICKER_BADGES.find((b) => b.id === id)?.isUnlocked(profile, 1)).toBe(true);
    }
  });
});
