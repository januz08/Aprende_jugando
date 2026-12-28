import type { AppDatabase } from '../../core/types';
import { createDefaultDb, createProfile, LEGACY_LS_KEY } from './schema';

export function migrateFromLegacyLocalStorage(): AppDatabase | null {
  try {
    const raw = localStorage.getItem(LEGACY_LS_KEY);
    if (!raw) return null;
    const legacy = JSON.parse(raw) as Record<string, unknown>;
    const profile = createProfile({
      id: 'default',
      name: typeof legacy.name === 'string' ? legacy.name : '',
      maxNum: typeof legacy.maxNum === 'number' ? legacy.maxNum : 100,
      maxNumCustom: typeof legacy.maxNum === 'number',
      voice: typeof legacy.voice === 'boolean' ? legacy.voice : true,
      voiceName: typeof legacy.voiceName === 'string' ? legacy.voiceName : '',
      intro: typeof legacy.intro === 'boolean' ? legacy.intro : true,
      stats: (legacy.stats as AppDatabase['profiles'][number]['stats']) ?? {},
      hist: Array.isArray(legacy.hist) ? legacy.hist : [],
      stars: typeof legacy.stars === 'number' ? legacy.stars : 0,
      found: Array.isArray(legacy.found) ? legacy.found : []
    });
    return {
      version: 2,
      activeProfileId: profile.id,
      profiles: [profile]
    };
  } catch {
    return null;
  }
}

export function validateImportedDb(raw: unknown): AppDatabase {
  if (!raw || typeof raw !== 'object') throw new Error('Archivo JSON inválido.');
  const obj = raw as Partial<AppDatabase>;
  if (!Array.isArray(obj.profiles) || obj.profiles.length === 0) {
    throw new Error('No se encontraron perfiles válidos en el archivo.');
  }
  const profiles = obj.profiles.map((p) => createProfile(p));
  const activeProfileId =
    profiles.find((p) => p.id === obj.activeProfileId)?.id ?? profiles[0]!.id;
  return {
    version: 2,
    activeProfileId,
    profiles
  };
}

export function ensureValidDb(db: AppDatabase | null): AppDatabase {
  if (!db || !Array.isArray(db.profiles) || db.profiles.length === 0) {
    return migrateFromLegacyLocalStorage() ?? createDefaultDb();
  }
  const normalizedProfiles = db.profiles.map((p) => {
    const profile = createProfile(p);
    if (!profile.maxNumCustom && profile.maxNum === 20) {
      return { ...profile, maxNum: 100 };
    }
    return profile;
  });
  return {
    ...db,
    version: 2,
    ...(typeof db.savedAt === 'number' ? { savedAt: db.savedAt } : {}),
    profiles: normalizedProfiles,
    activeProfileId:
      normalizedProfiles.find((p) => p.id === db.activeProfileId)?.id ?? normalizedProfiles[0]!.id
  };
}

export function chooseFresherDb(
  a: AppDatabase | null,
  b: AppDatabase | null
): AppDatabase | null {
  if (!a) return b;
  if (!b) return a;
  const aStamp = a.savedAt ?? Math.max(0, ...a.profiles.map((p) => p.updatedAt ?? 0));
  const bStamp = b.savedAt ?? Math.max(0, ...b.profiles.map((p) => p.updatedAt ?? 0));
  if (aStamp !== bStamp) return aStamp >= bStamp ? a : b;
  const aScore = a.profiles.reduce((s, p) => s + p.stars + p.hist.length + p.found.length, 0);
  const bScore = b.profiles.reduce((s, p) => s + p.stars + p.hist.length + p.found.length, 0);
  return aScore >= bScore ? a : b;
}
