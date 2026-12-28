import { beforeEach, describe, expect, it } from 'vitest';
import {
  chooseFresherDb,
  ensureValidDb,
  migrateFromLegacyLocalStorage,
  validateImportedDb
} from '../../src/services/storage/migration';
import { loadDatabase, saveDatabaseSync } from '../../src/services/storage/indexeddb';
import { createProfile, LEGACY_LS_KEY } from '../../src/services/storage/schema';

const mem = new Map<string, string>();
if (typeof globalThis.localStorage === 'undefined') {
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => mem.set(k, v),
      clear: () => mem.clear()
    }
  });
}

describe('Migración desde localStorage aprendoJugando.v1 e importación JSON', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('migra nombre, estrellas, maxNum, historial y mezclas descubiertas sin pérdida', () => {
    localStorage.setItem(
      LEGACY_LS_KEY,
      JSON.stringify({
        name: 'Sofía',
        maxNum: 500,
        stars: 14,
        found: ['amarillo+rojo'],
        hist: [{ d: 1000, c: 'contar', s: 8, t: 8, st: 3 }]
      })
    );

    const db = migrateFromLegacyLocalStorage();
    expect(db).not.toBeNull();
    expect(db?.profiles[0]?.name).toBe('Sofía');
    expect(db?.profiles[0]?.maxNum).toBe(500);
    expect(db?.profiles[0]?.stars).toBe(14);
    expect(db?.profiles[0]?.found).toEqual(['amarillo+rojo']);
  });

  it('valida archivos JSON importados correctamente', () => {
    expect(() => validateImportedDb({})).toThrow();
    const valid = validateImportedDb({
      version: 2,
      activeProfileId: 'p1',
      profiles: [{ id: 'p1', name: 'Lucas', stars: 9 }]
    });
    expect(valid.profiles[0]?.name).toBe('Lucas');
    expect(valid.profiles[0]?.stars).toBe(9);
  });

  it('usa 100 como máximo de números por defecto y actualiza perfiles sin ajuste manual de 20 a 100', () => {
    const fresh = createProfile({ name: 'Leo' });
    expect(fresh.maxNum).toBe(100);

    const upgraded = ensureValidDb({
      version: 2,
      activeProfileId: 'p-old',
      profiles: [
        createProfile({ id: 'p-old', name: 'Ana', maxNum: 20 }),
        createProfile({ id: 'p-custom', name: 'Nico', maxNum: 20, maxNumCustom: true })
      ]
    });

    expect(upgraded.profiles[0]?.maxNum).toBe(100);
    expect(upgraded.profiles[1]?.maxNum).toBe(20);
  });

  it('conserva el progreso del usuario en respaldo sincrónico mientras no se elimine', async () => {
    const p = createProfile({ id: 'u1', name: 'Camila', stars: 19 });
    saveDatabaseSync({
      version: 2,
      activeProfileId: 'u1',
      profiles: [p],
      savedAt: 5000
    });

    const loaded = await loadDatabase();
    expect(loaded.profiles[0]?.name).toBe('Camila');
    expect(loaded.profiles[0]?.stars).toBe(19);

    const newer = chooseFresherDb(
      { version: 2, activeProfileId: 'u1', profiles: [p], savedAt: 5000 },
      { version: 2, activeProfileId: 'u1', profiles: [{ ...p, stars: 24 }], savedAt: 6000 }
    );
    expect(newer?.profiles[0]?.stars).toBe(24);
  });
});
