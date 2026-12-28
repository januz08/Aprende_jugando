import type { AppDatabase } from '../../core/types';
import { validateImportedDb } from './migration';

export async function pushSyncToSupabase(db: AppDatabase): Promise<number> {
  if (!db.sync?.enabled || !db.sync.url || !db.sync.anonKey || !db.sync.accessToken) {
    throw new Error('Sincronización en la nube no configurada.');
  }
  const baseUrl = db.sync.url.replace(/\/+$/, '');
  const res = await fetch(`${baseUrl}/rest/v1/family_backups`, {
    method: 'POST',
    headers: {
      apikey: db.sync.anonKey,
      Authorization: `Bearer ${db.sync.accessToken}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates'
    },
    body: JSON.stringify({
      email: db.sync.userEmail ?? 'parent',
      payload: {
        version: db.version,
        activeProfileId: db.activeProfileId,
        profiles: db.profiles
      },
      updated_at: new Date().toISOString()
    })
  });
  if (!res.ok) throw new Error(`Error al sincronizar (${res.status}).`);
  return Date.now();
}

export async function pullSyncFromSupabase(db: AppDatabase): Promise<AppDatabase> {
  if (!db.sync?.enabled || !db.sync.url || !db.sync.anonKey || !db.sync.accessToken) {
    throw new Error('Sincronización en la nube no configurada.');
  }
  const baseUrl = db.sync.url.replace(/\/+$/, '');
  const res = await fetch(`${baseUrl}/rest/v1/family_backups?select=payload&limit=1`, {
    headers: {
      apikey: db.sync.anonKey,
      Authorization: `Bearer ${db.sync.accessToken}`
    }
  });
  if (!res.ok) throw new Error(`Error al descargar (${res.status}).`);
  const rows = (await res.json()) as Array<{ payload: unknown }>;
  if (!rows[0]) throw new Error('No hay respaldo en la nube todavía.');
  const validated = validateImportedDb(rows[0].payload);
  return {
    ...validated,
    sync: { ...db.sync, lastSyncAt: Date.now(), pendingPush: false }
  };
}
