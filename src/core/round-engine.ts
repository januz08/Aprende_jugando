import type {
  CategoryId,
  CategoryStat,
  ChildProfile,
  OptionValue,
  PlayableCategoryId,
  Question
} from './types';
import { CATEGORY_MAP, PLAYABLE_CATEGORIES, levelsOf } from './categories';
import { pick, shuffle } from './utils';

export const OPTION_PALETTE = [
  '#2e6fd9', // azul
  '#e0488d', // rosado
  '#7e4ee6', // morado
  '#cc6200', // naranja
  '#008996', // turquesa
  '#d94350' // coral
] as const;

export function assignOptionColors(
  opts: OptionValue[],
  ans: OptionValue,
  avoidAnswerColor?: string | null
): string[] {
  const palette = shuffle(OPTION_PALETTE).slice(0, Math.max(opts.length, 1));
  const ansIdx = opts.map(String).indexOf(String(ans));
  if (ansIdx >= 0 && avoidAnswerColor && palette[ansIdx] === avoidAnswerColor) {
    const swapIdx = palette.findIndex((c, idx) => idx !== ansIdx && c !== avoidAnswerColor);
    if (swapIdx >= 0) {
      [palette[ansIdx], palette[swapIdx]] = [palette[swapIdx]!, palette[ansIdx]!];
    } else {
      const alt = OPTION_PALETTE.find((c) => !palette.includes(c) && c !== avoidAnswerColor);
      if (alt) palette[ansIdx] = alt;
    }
  }
  return palette;
}

export function avoidRepeatedAnswerIndex(
  opts: OptionValue[],
  ans: OptionValue,
  recentIndices: number[]
): OptionValue[] {
  if (opts.length <= 1 || recentIndices.length === 0) return opts;
  const lastIdx = recentIndices[recentIndices.length - 1];
  const ansStr = String(ans);
  let copy = opts.slice();
  if (copy.map(String).indexOf(ansStr) === lastIdx) {
    for (let i = 0; i < 12 && copy.map(String).indexOf(ansStr) === lastIdx; i++) {
      copy = shuffle(copy);
    }
  }
  return copy;
}

export type Mark = 'ok' | 'meh' | 'no';

export interface ActiveQuestion {
  question: Question;
  opts: OptionValue[];
  tries: number;
  excluded: Set<string>;
}

export interface RoundState {
  cat: CategoryId;
  index: number;
  total: number;
  score: number;
  marks: Mark[];
  usedKeys: Set<string>;
}

export const defaultStat = (): CategoryStat => ({
  lvl: 0,
  rounds: 0,
  ans: 0,
  ok: 0,
  stars: 0,
  best: 0,
  seen: []
});

export function getStat(profile: ChildProfile, id: CategoryId): CategoryStat {
  return profile.stats[id] ?? defaultStat();
}

export function clampLevel(profile: ChildProfile, id: CategoryId): number {
  const levels = levelsOf(id, profile.maxNum);
  return Math.min(getStat(profile, id).lvl, Math.max(0, levels.length - 1));
}

export function generateQuestionForRound(
  profile: ChildProfile,
  round: RoundState
): ActiveQuestion {
  const catId: PlayableCategoryId =
    round.cat === 'mezcla' ? pick(PLAYABLE_CATEGORIES).id : round.cat;
  const plugin = CATEGORY_MAP[catId];
  const stat = getStat(profile, catId);
  const lvl = clampLevel(profile, catId);

  let generated = plugin.generate(lvl, profile.maxNum);
  for (let i = 0; i < 80; i++) {
    generated = plugin.generate(lvl, profile.maxNum);
    const fullKey = `${catId}${generated.key}`;
    if (!round.usedKeys.has(fullKey) && (i > 40 || !stat.seen.includes(generated.key))) {
      break;
    }
  }

  const question: Question = { ...generated, cat: catId };
  round.usedKeys.add(`${catId}${question.key}`);

  const nextSeen = [...stat.seen, question.key].slice(-60);
  profile.stats[catId] = { ...stat, seen: nextSeen };

  return {
    question,
    opts: question.mk(),
    tries: 0,
    excluded: new Set()
  };
}

export function createRound(cat: CategoryId, total = 8): RoundState {
  return {
    cat,
    index: 0,
    total,
    score: 0,
    marks: [],
    usedKeys: new Set()
  };
}

export function reshuffleOptions(active: ActiveQuestion): OptionValue[] {
  const ansStr = String(active.question.ans);
  const oldIdx = active.opts.map(String).indexOf(ansStr);
  let opts = active.question.mk(active.excluded);
  for (
    let i = 0;
    i < 12 && opts.length > 1 && opts.map(String).indexOf(ansStr) === oldIdx;
    i++
  ) {
    opts = shuffle(opts);
  }
  active.opts = opts;
  return opts;
}

export function starsForScore(score: number, total: number): 1 | 2 | 3 {
  if (score >= total) return 3;
  if (score >= total - 2) return 2;
  return 1;
}

export function finalizeRound(
  profile: ChildProfile,
  round: RoundState
): { stars: 1 | 2 | 3; levelMessage: string } {
  const cat = round.cat;
  const levels = levelsOf(cat, profile.maxNum);
  const stat = getStat(profile, cat);
  const stars = starsForScore(round.score, round.total);

  let lvl = Math.min(stat.lvl, levels.length - 1);
  let levelMessage = '';

  if (cat !== 'mezcla') {
    if (round.score >= round.total - 1 && lvl < levels.length - 1) {
      lvl++;
      levelMessage = `¡Subiste de nivel! Ahora: ${levels[lvl]}`;
    } else if (round.score <= 3 && lvl > 0) {
      lvl--;
      levelMessage = 'Vamos a practicar un poquito más fácil.';
    }
  }

  profile.stats[cat] = {
    ...stat,
    lvl,
    rounds: stat.rounds + 1,
    stars: stat.stars + stars,
    best: Math.max(stat.best, round.score)
  };
  profile.stars += stars;
  profile.hist = [
    ...profile.hist,
    { d: Date.now(), c: cat, s: round.score, t: round.total, st: stars }
  ].slice(-300);
  profile.updatedAt = Date.now();

  return { stars, levelMessage };
}
