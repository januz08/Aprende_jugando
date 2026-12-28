import type { AccessoryId, ChildProfile } from '../core/types';

export interface AccessoryItem {
  id: AccessoryId;
  name: string;
  emoji: string;
  unlockText: string;
  isUnlocked: (p: ChildProfile, streakDays: number) => boolean;
}

export interface StickerBadge {
  id: string;
  title: string;
  emoji: string;
  description: string;
  isUnlocked: (p: ChildProfile, streakDays: number) => boolean;
}

export interface DailyMission {
  id: string;
  claimKey: string;
  title: string;
  current: number;
  target: number;
  rewardStars: number;
  done: boolean;
  claimed: boolean;
}

function localDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computeStreakDays(hist: ChildProfile['hist'], now = Date.now()): number {
  if (!hist.length) return 0;
  const days = new Set(hist.map((h) => localDateKey(h.d)));
  const oneDay = 24 * 60 * 60 * 1000;
  const todayKey = localDateKey(now);
  const yesterdayKey = localDateKey(now - oneDay);

  let cursor = days.has(todayKey) ? now : days.has(yesterdayKey) ? now - oneDay : 0;
  if (!cursor) return 0;

  let streak = 0;
  while (days.has(localDateKey(cursor))) {
    streak += 1;
    cursor -= oneDay;
  }
  return streak;
}

export function getDailyMissions(profile: ChildProfile, now = Date.now()): DailyMission[] {
  const todayKey = localDateKey(now);
  const todayHist = profile.hist.filter((h) => localDateKey(h.d) === todayKey);
  const roundsToday = todayHist.length;
  const distinctCatsToday = new Set(todayHist.map((h) => h.c)).size;
  const perfectToday = todayHist.filter((h) => h.st === 3).length;
  const claimedSet = new Set(profile.claimedMissions);

  const defs = [
    {
      id: 'rounds2',
      title: 'Juega 2 rondas hoy',
      current: Math.min(2, roundsToday),
      target: 2,
      rewardStars: 5
    },
    {
      id: 'variety2',
      title: 'Prueba 2 juegos distintos hoy',
      current: Math.min(2, distinctCatsToday),
      target: 2,
      rewardStars: 5
    },
    {
      id: 'perfect1',
      title: 'Consigue 3 estrellas en una ronda',
      current: Math.min(1, perfectToday),
      target: 1,
      rewardStars: 8
    },
    {
      id: 'rounds4',
      title: 'Juega 4 rondas hoy',
      current: Math.min(4, roundsToday),
      target: 4,
      rewardStars: 10
    }
  ];

  return defs.map((m) => {
    const claimKey = `${todayKey}:${m.id}`;
    return {
      ...m,
      claimKey,
      done: m.current >= m.target,
      claimed: claimedSet.has(claimKey)
    };
  });
}

export const ACCESSORIES: readonly AccessoryItem[] = [
  {
    id: 'none',
    name: 'Clásico',
    emoji: '🐾',
    unlockText: 'Siempre disponible',
    isUnlocked: () => true
  },
  {
    id: 'cap',
    name: 'Gorra azul',
    emoji: '🧢',
    unlockText: 'Gana 3 estrellas',
    isUnlocked: (p) => p.stars >= 3
  },
  {
    id: 'bow',
    name: 'Corbatín feliz',
    emoji: '🎀',
    unlockText: 'Consigue una ronda con 3 estrellas',
    isUnlocked: (p) => p.hist.some((h) => h.st === 3)
  },
  {
    id: 'headphones',
    name: 'Audífonos musicales',
    emoji: '🎧',
    unlockText: 'Juega 1 ronda en Sorpresa',
    isUnlocked: (p) => (p.stats.mezcla?.rounds ?? 0) >= 1
  },
  {
    id: 'glasses',
    name: 'Lentes geniales',
    emoji: '🕶️',
    unlockText: 'Gana 8 estrellas',
    isUnlocked: (p) => p.stars >= 8
  },
  {
    id: 'pirate',
    name: 'Sombrero pirata',
    emoji: '🏴‍☠️',
    unlockText: 'Gana 12 estrellas',
    isUnlocked: (p) => p.stars >= 12
  },
  {
    id: 'beret',
    name: 'Boina de pintor',
    emoji: '🎨',
    unlockText: 'Descubre 5 mezclas de pintura',
    isUnlocked: (p) => p.found.length >= 5
  },
  {
    id: 'chef',
    name: 'Gorro de chef',
    emoji: '👨‍🍳',
    unlockText: 'Juega 3 rondas en Contar o Sumar',
    isUnlocked: (p) => (p.stats.contar?.rounds ?? 0) + (p.stats.suma?.rounds ?? 0) >= 3
  },
  {
    id: 'crown',
    name: 'Corona real',
    emoji: '👑',
    unlockText: 'Gana 18 estrellas',
    isUnlocked: (p) => p.stars >= 18
  },
  {
    id: 'hero',
    name: 'Antifaz de héroe',
    emoji: '🦸',
    unlockText: 'Gana 22 estrellas',
    isUnlocked: (p) => p.stars >= 22
  },
  {
    id: 'dino',
    name: 'Gorro de dinosaurio',
    emoji: '🦖',
    unlockText: 'Completa 5 rondas en total',
    isUnlocked: (p) => p.hist.length >= 5
  },
  {
    id: 'flower',
    name: 'Corona de flores',
    emoji: '🌸',
    unlockText: 'Descubre 10 mezclas de pintura',
    isUnlocked: (p) => p.found.length >= 10
  },
  {
    id: 'astronaut',
    name: 'Casco espacial',
    emoji: '🚀',
    unlockText: 'Juega 3 días seguidos o junta 30 estrellas',
    isUnlocked: (p, streak) => streak >= 3 || p.stars >= 30
  },
  {
    id: 'wizard',
    name: 'Sombrero mágico',
    emoji: '🪄',
    unlockText: 'Gana 50 estrellas',
    isUnlocked: (p) => p.stars >= 50
  }
];

export const STICKER_BADGES: readonly StickerBadge[] = [
  {
    id: 'first-round',
    title: 'Primer paso',
    emoji: '🌱',
    description: 'Completa tu primera ronda de juego.',
    isUnlocked: (p) => p.hist.length >= 1
  },
  {
    id: 'perfect-8',
    title: '¡8 de 8!',
    emoji: '🌟',
    description: 'Responde todas bien al primer intento.',
    isUnlocked: (p) => p.hist.some((h) => h.s === h.t && h.t >= 8)
  },
  {
    id: 'word-friend',
    title: 'Amigo de letras',
    emoji: '📖',
    description: 'Juega Vocales y Letras.',
    isUnlocked: (p) =>
      (p.stats.vocales?.rounds ?? 0) >= 1 && (p.stats.letras?.rounds ?? 0) >= 1
  },
  {
    id: 'syllable-reader',
    title: 'Lector de sílabas',
    emoji: '🧩',
    description: 'Completa 2 rondas en Sílabas.',
    isUnlocked: (p) => (p.stats.silabas?.rounds ?? 0) >= 2
  },
  {
    id: 'math-explorer',
    title: 'Genio de cuentas',
    emoji: '🧮',
    description: 'Juega Contar, Sumar y Restar.',
    isUnlocked: (p) =>
      (p.stats.contar?.rounds ?? 0) >= 1 &&
      (p.stats.suma?.rounds ?? 0) >= 1 &&
      (p.stats.resta?.rounds ?? 0) >= 1
  },
  {
    id: 'numbers-100',
    title: 'Campeón del 100',
    emoji: '🔢',
    description: 'Completa 2 rondas en Números.',
    isUnlocked: (p) => (p.stats.numeros?.rounds ?? 0) >= 2
  },
  {
    id: 'multi-star',
    title: 'Súper multiplicador',
    emoji: '✖️',
    description: 'Completa 1 ronda en Multiplicar.',
    isUnlocked: (p) => (p.stats.multi?.rounds ?? 0) >= 1
  },
  {
    id: 'color-detect',
    title: 'Cazador de colores',
    emoji: '🌈',
    description: 'Completa 2 rondas en Colores.',
    isUnlocked: (p) => (p.stats.colores?.rounds ?? 0) >= 2
  },
  {
    id: 'surprise-fan',
    title: 'Caja de sorpresas',
    emoji: '🎁',
    description: 'Completa 2 rondas en Sorpresa.',
    isUnlocked: (p) => (p.stats.mezcla?.rounds ?? 0) >= 2
  },
  {
    id: 'color-master',
    title: 'Pequeño pintor',
    emoji: '🎨',
    description: 'Descubre las 15 mezclas de colores.',
    isUnlocked: (p) => p.found.length >= 15
  },
  {
    id: 'collector-25',
    title: 'Estrella brillante',
    emoji: '✨',
    description: 'Junta 25 estrellas en total.',
    isUnlocked: (p) => p.stars >= 25
  },
  {
    id: 'collector-50',
    title: 'Coleccionista dorado',
    emoji: '👑',
    description: 'Junta 50 estrellas en total.',
    isUnlocked: (p) => p.stars >= 50
  },
  {
    id: 'streak-3',
    title: 'Súper constancia',
    emoji: '🔥',
    description: 'Juega 3 días seguidos.',
    isUnlocked: (_p, streak) => streak >= 3
  }
];
