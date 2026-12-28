import type { AppDatabase, ChildProfile } from '../../core/types';

export const LEGACY_LS_KEY = 'aprendoJugando.v1';
export const DB_LS_BACKUP_KEY = 'aprendoJugando.v2';
export const IDB_NAME = 'aprendoJugandoDB';
export const IDB_STORE = 'state';
export const IDB_RECORD_KEY = 'app';

export function normalizeProfileName(name: string): string {
  return name.trim().toLocaleLowerCase('es-419');
}

export function hasProfileProgress(p: ChildProfile): boolean {
  return (
    p.stars > 0 ||
    p.hist.length > 0 ||
    p.found.length > 0 ||
    p.claimedMissions.length > 0 ||
    Object.keys(p.stats).length > 0
  );
}

export function createProfile(partial: Partial<ChildProfile> = {}): ChildProfile {
  return {
    id: partial.id ?? crypto.randomUUID?.() ?? `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: partial.name ?? '',
    avatar: partial.avatar ?? 'mapi',
    equippedAccessory: partial.equippedAccessory ?? 'none',
    maxNum: typeof partial.maxNum === 'number' ? Math.max(10, Math.min(100000, partial.maxNum)) : 100,
    ...(partial.maxNumCustom !== undefined ? { maxNumCustom: partial.maxNumCustom } : {}),
    voice: partial.voice ?? true,
    voiceName: partial.voiceName ?? '',
    intro: partial.intro ?? true,
    sfxVolume: typeof partial.sfxVolume === 'number' ? partial.sfxVolume : 1,
    voiceVolume: typeof partial.voiceVolume === 'number' ? partial.voiceVolume : 1,
    theme: partial.theme ?? 'auto',
    stats: partial.stats ?? {},
    hist: partial.hist ?? [],
    stars: typeof partial.stars === 'number' ? partial.stars : 0,
    found: partial.found ?? [],
    claimedMissions: Array.isArray(partial.claimedMissions) ? partial.claimedMissions : [],
    updatedAt: partial.updatedAt ?? Date.now()
  };
}

export function createDefaultDb(): AppDatabase {
  const first = createProfile({ id: 'default' });
  return {
    version: 2,
    activeProfileId: first.id,
    profiles: [first]
  };
}
