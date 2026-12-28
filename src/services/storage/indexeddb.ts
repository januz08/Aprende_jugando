import type { AppDatabase } from '../../core/types';
import { chooseFresherDb, ensureValidDb, migrateFromLegacyLocalStorage } from './migration';
import { DB_LS_BACKUP_KEY, IDB_NAME, IDB_RECORD_KEY, IDB_STORE } from './schema';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function readLocalBackup(): AppDatabase | null {
  try {
    const raw = localStorage.getItem(DB_LS_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppDatabase;
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDatabaseSync(db: AppDatabase): AppDatabase {
  const stamped: AppDatabase = { ...db, savedAt: db.savedAt ?? Date.now() };
  try {
    localStorage.setItem(DB_LS_BACKUP_KEY, JSON.stringify(stamped));
  } catch {
    // Ignorar si el almacenamiento local está lleno o bloqueado
  }
  return stamped;
}

export async function loadDatabase(): Promise<AppDatabase> {
  const localBackup = readLocalBackup();
  let idbRecord: AppDatabase | null = null;
  try {
    const idb = await openDb();
    idbRecord = await new Promise<AppDatabase | null>((resolve, reject) => {
      const tx = idb.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_RECORD_KEY);
      req.onsuccess = () => resolve((req.result as AppDatabase | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    idbRecord = null;
  }

  const fresher = chooseFresherDb(
    idbRecord && Array.isArray(idbRecord.profiles) && idbRecord.profiles.length ? idbRecord : null,
    localBackup
  );
  if (fresher) {
    const normalized = ensureValidDb(fresher);
    if (!localBackup || (idbRecord?.savedAt ?? 0) > (localBackup.savedAt ?? 0)) {
      saveDatabaseSync(normalized);
    }
    return normalized;
  }

  const migrated = ensureValidDb(migrateFromLegacyLocalStorage());
  await saveDatabase(migrated);
  return migrated;
}

export async function saveDatabase(db: AppDatabase): Promise<void> {
  const stamped = saveDatabaseSync({ ...db, savedAt: Date.now() });
  try {
    const idb = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = idb.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(stamped, IDB_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback silencioso si el entorno bloquea IndexedDB (ya respaldado en localStorage)
  }
}
