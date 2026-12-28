export type PlayableCategoryId =
  | 'contar'
  | 'numeros'
  | 'letras'
  | 'vocales'
  | 'silabas'
  | 'suma'
  | 'resta'
  | 'multi'
  | 'colores';

export type CategoryId = PlayableCategoryId | 'mezcla';
export type ScreenId = 'home' | 'intro' | 'game' | 'result' | 'lab' | 'rewards' | 'parents';
export type Speaker = 'm' | 'c';
export type DialogueLine = readonly [Speaker, string];
export type ThemePreference = 'auto' | 'light' | 'dark';
export type AccessoryId =
  | 'none'
  | 'cap'
  | 'bow'
  | 'glasses'
  | 'pirate'
  | 'beret'
  | 'chef'
  | 'headphones'
  | 'crown'
  | 'hero'
  | 'flower'
  | 'dino'
  | 'astronaut'
  | 'wizard';

export type VisualSpec =
  | { type: 'none' }
  | { type: 'pile'; emoji: string; count: number; goneFrom?: number; equation?: string }
  | { type: 'sum'; emoji: string; a: number; b: number; equation: string }
  | { type: 'multi'; emoji: string; groups: number; perGroup: number; equation: string }
  | { type: 'sequence'; items: readonly string[]; answerIndex?: number; answerLabel?: string }
  | { type: 'equation'; text: string }
  | { type: 'glyph'; value: string }
  | { type: 'word'; emoji: string; masked: string; sayWord?: string; sayParts?: string }
  | {
      type: 'syllable-mix';
      left: string;
      right: string;
      result?: string;
      sayLeft?: string;
      sayRight?: string;
      sayResult?: string;
    }
  | { type: 'picture'; emoji: string }
  | { type: 'color-target'; hex: string; label: string }
  | { type: 'color-mix'; aHex: string; bHex: string; rHex: string | null; label: string; reverse?: boolean }
  | { type: 'demo-count'; emoji: string; count: number }
  | { type: 'demo-arrow'; left: string; right: string }
  | { type: 'demo-word-arrow'; emoji: string; letter: string }
  | { type: 'demo-sum'; emoji: string; a: number; b: number }
  | { type: 'demo-sub'; emoji: string; total: number; left: number }
  | { type: 'demo-multi'; emoji: string; groups: number; perGroup: number }
  | { type: 'demo-blobs'; colors: readonly string[] }
  | { type: 'demo-obj-color'; emoji: string; hex: string }
  | { type: 'demo-surprise' };

export type OptionKind = 'text' | 'color' | 'pair';
export type OptionValue = string | number;

export interface Question {
  key: string;
  cat: PlayableCategoryId;
  kind: OptionKind;
  text: string;
  say: string;
  explain?: string;
  vis: VisualSpec;
  mk: (excluded?: Set<string>) => OptionValue[];
  ans: OptionValue;
  sayAns?: string;
  showAns?: string;
  okVis?: VisualSpec;
  okSay?: string;
}

export interface CategoryPlugin {
  id: PlayableCategoryId;
  name: string;
  glyph: string;
  color: string;
  textColor?: string;
  levels: (maxNum: number) => string[];
  generate: (level: number, maxNum: number) => Omit<Question, 'cat'>;
}

export interface IntroScript {
  lines: DialogueLine[];
  demo: VisualSpec;
}

export interface CategoryStat {
  lvl: number;
  rounds: number;
  ans: number;
  ok: number;
  stars: number;
  best: number;
  seen: string[];
}

export interface HistoryEntry {
  d: number;
  c: CategoryId;
  s: number;
  t: number;
  st: 1 | 2 | 3;
}

export interface ChildProfile {
  id: string;
  name: string;
  avatar: 'mapi' | 'tito';
  equippedAccessory: AccessoryId;
  maxNum: number;
  maxNumCustom?: boolean;
  voice: boolean;
  voiceName: string;
  intro: boolean;
  sfxVolume: number;
  voiceVolume: number;
  theme: ThemePreference;
  stats: Partial<Record<CategoryId, CategoryStat>>;
  hist: HistoryEntry[];
  stars: number;
  found: string[];
  claimedMissions: string[];
  updatedAt: number;
}

export interface SyncConfig {
  enabled: boolean;
  url: string;
  anonKey: string;
  userEmail?: string;
  accessToken?: string;
  lastSyncAt?: number;
  pendingPush?: boolean;
}

export interface AppDatabase {
  version: 2;
  activeProfileId: string;
  profiles: ChildProfile[];
  sync?: SyncConfig;
  savedAt?: number;
}
