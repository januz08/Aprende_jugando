import { useEffect, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import type { AppDatabase, ChildProfile, ThemePreference } from '../../core/types';
import { PLAYABLE_CATEGORIES, categoryName, levelsOf } from '../../core/categories';
import { clampLevel, getStat } from '../../core/round-engine';
import { LAB_MIXES } from '../../data/colors';
import { TEXTS } from '../../i18n/es-419';
import {
  STORE_PRODUCTS,
  getStoreEntitlement,
  restoreNativePurchases
} from '../../services/billing/store';
import type { VoiceInfo } from '../../services/voice';
import { ConfirmModal } from '../components/ConfirmModal';
import { PWAInstallButton } from '../components/PwaPrompts';
import { StarIcon } from '../components/StarIcon';

const PRESETS = [10, 20, 50, 100, 500, 1000, 10000] as const;

export function ParentsScreen({
  db,
  profile,
  voices,
  isInstallable,
  isInstalled = false,
  isIOS,
  isAndroid = false,
  isWindows = false,
  onInstallApp,
  onBack,
  onUpdateProfile,
  onCreateProfile,
  onSwitchProfile,
  onDeleteProfile,
  onResetHistory,
  onResetProfile,
  onExportJson,
  onImportJson,
  onTestVoice,
  onConfigureSync,
  onPushSync,
  onPullSync
}: {
  db: AppDatabase;
  profile: ChildProfile;
  voices: VoiceInfo[];
  isInstallable: boolean;
  isInstalled?: boolean;
  isIOS: boolean;
  isAndroid?: boolean;
  isWindows?: boolean;
  onInstallApp: () => Promise<boolean>;
  onBack: () => void;
  onUpdateProfile: (patch: Partial<ChildProfile>) => void;
  onCreateProfile: (name: string, avatar: 'mapi' | 'tito') => void;
  onSwitchProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onResetHistory: () => void;
  onResetProfile: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => Promise<void>;
  onTestVoice: () => void;
  onConfigureSync: (cfg: NonNullable<AppDatabase['sync']>) => void;
  onPushSync: () => Promise<string>;
  onPullSync: () => Promise<string>;
}) {
  const [maxInput, setMaxInput] = useState(String(profile.maxNum));
  const [newProfileName, setNewProfileName] = useState('');
  const [newAvatar, setNewAvatar] = useState<'mapi' | 'tito'>('tito');
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmResetHistory, setConfirmResetHistory] = useState(false);
  const [confirmDeleteProfile, setConfirmDeleteProfile] = useState<ChildProfile | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [syncUrl, setSyncUrl] = useState(db.sync?.url ?? '');
  const [syncKey, setSyncKey] = useState(db.sync?.anonKey ?? '');
  const [syncToken, setSyncToken] = useState(db.sync?.accessToken ?? '');

  useEffect(() => {
    setMaxInput(String(profile.maxNum));
  }, [profile.id, profile.maxNum]);

  const allStats = Object.entries(profile.stats).filter(([k]) => k !== 'mezcla');
  const ans = allStats.reduce((a, [, s]) => a + (s?.ans ?? 0), 0);
  const ok = allStats.reduce((a, [, s]) => a + (s?.ok ?? 0), 0);
  const days = new Set(profile.hist.map((h) => new Date(h.d).toDateString())).size;
  const totalMixes = Object.keys(LAB_MIXES).length;

  const rated = PLAYABLE_CATEGORIES.map((c) => ({ c, s: getStat(profile, c.id) }))
    .filter((x) => x.s.ans >= 5)
    .map((x) => ({ ...x, p: x.s.ok / x.s.ans }));

  const weakest = rated.length ? rated.reduce((a, b) => (b.p < a.p ? b : a)) : null;
  const strongest = rated.length ? rated.reduce((a, b) => (b.p > a.p ? b : a)) : null;

  const applyMax = (raw: string) => {
    let v = Math.round(Number(raw));
    if (!(v >= 10)) v = 10;
    if (v > 100000) v = 100000;
    setMaxInput(String(v));
    onUpdateProfile({ maxNum: v, maxNumCustom: true });
  };

  const stepCategoryLevel = (catId: (typeof PLAYABLE_CATEGORIES)[number]['id'], delta: -1 | 1) => {
    const lvls = levelsOf(catId, profile.maxNum);
    const cur = clampLevel(profile, catId);
    const nextLvl = Math.max(0, Math.min(lvls.length - 1, cur + delta));
    const stat = getStat(profile, catId);
    onUpdateProfile({
      stats: {
        ...profile.stats,
        [catId]: { ...stat, lvl: nextLvl }
      }
    });
  };

  return (
    <section id="parents" className="screen">
      <div className="card">
        <div className="gbar">
          <button type="button" className="btn alt" onClick={onBack}>
            {TEXTS.back}
          </button>
          <PWAInstallButton
            isInstallable={isInstallable}
            isInstalled={isInstalled}
            isIOS={isIOS}
            isAndroid={isAndroid}
            isWindows={isWindows}
            onInstall={onInstallApp}
          />
        </div>

        <h2 className="aj-h2">Avance de {profile.name || 'tu hijo'}</h2>
        <p className="sub">Resumen de todo lo jugado en este dispositivo.</p>

        <div className="kpis">
          <div className="kpi">
            <b>{profile.hist.length}</b>
            <span>rondas jugadas</span>
          </div>
          <div className="kpi">
            <b>{ans ? `${Math.round((ok / ans) * 100)}%` : '—'}</b>
            <span>aciertos al primer intento</span>
          </div>
          <div className="kpi">
            <b>{profile.stars}</b>
            <span>estrellas ganadas</span>
          </div>
          <div className="kpi">
            <b>{days}</b>
            <span>{days === 1 ? 'día de juego' : 'días de juego'}</span>
          </div>
          <div className="kpi">
            <b>
              {profile.found.length} de {totalMixes}
            </b>
            <span>mezclas descubiertas</span>
          </div>
        </div>

        <div className="tip">
          {!weakest || !strongest ? (
            'Cuando juegue algunas rondas, aquí verás en qué le conviene practicar más.'
          ) : weakest.p < 0.75 ? (
            <>
              <b>Conviene practicar: {weakest.c.name}</b> ({Math.round(weakest.p * 100)}% de
              aciertos). Juega esa categoría con él y usa objetos reales para contar.
            </>
          ) : (
            <>
              <b>¡Va muy bien en todo!</b> Su punto fuerte es {strongest.c.name} (
              {Math.round(strongest.p * 100)}%). Puedes subir el número máximo en Ajustes.
            </>
          )}
        </div>

        <div className="sec">
          <h3>Por categoría</h3>
          <table className="stack">
            <thead>
              <tr>
                <th>Juego</th>
                <th>Nivel actual</th>
                <th>Rondas</th>
                <th>Aciertos</th>
                <th>Precisión</th>
              </tr>
            </thead>
            <tbody>
              {PLAYABLE_CATEGORIES.map((c) => {
                const s = getStat(profile, c.id);
                const lvls = levelsOf(c.id, profile.maxNum);
                const lvl = clampLevel(profile, c.id);
                const p = s.ans ? Math.round((s.ok / s.ans) * 100) : 0;
                return (
                  <tr key={c.id}>
                    <td data-l="Juego">
                      <b>{c.name}</b>
                    </td>
                    <td data-l="Nivel">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span>
                          {lvls[lvl]}{' '}
                          <span className="small">
                            ({lvl + 1}/{lvls.length})
                          </span>
                        </span>
                        <button
                          type="button"
                          className="btn alt"
                          style={{ minHeight: 36, padding: '2px 10px' }}
                          disabled={lvl <= 0}
                          aria-label={`Bajar nivel de ${c.name}`}
                          onClick={() => stepCategoryLevel(c.id, -1)}
                        >
                          −
                        </button>
                        <button
                          type="button"
                          className="btn alt"
                          style={{ minHeight: 36, padding: '2px 10px' }}
                          disabled={lvl >= lvls.length - 1}
                          aria-label={`Subir nivel de ${c.name}`}
                          onClick={() => stepCategoryLevel(c.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td data-l="Rondas" className="n">
                      {s.rounds}
                    </td>
                    <td data-l="Aciertos" className="n">
                      {s.ok} de {s.ans}
                    </td>
                    <td data-l="Precisión">
                      <div className="bar">
                        <i style={{ width: `${p}%`, background: c.color }} />
                      </div>
                      <span className="small">{s.ans ? `${p}%` : 'Sin jugar'}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="sec">
          <div className="sec-head">
            <h3>Últimas rondas</h3>
            <button
              type="button"
              className="btn alt"
              disabled={profile.hist.length === 0}
              onClick={() => setConfirmResetHistory(true)}
            >
              <RotateCcw size={18} aria-hidden="true" />
              <span>Reiniciar historial</span>
            </button>
          </div>
          <table className="stack">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Juego</th>
                <th>Resultado</th>
                <th>Estrellas</th>
              </tr>
            </thead>
            <tbody>
              {profile.hist.length === 0 ? (
                <tr>
                  <td colSpan={4} className="small">
                    Todavía no hay rondas.
                  </td>
                </tr>
              ) : (
                profile.hist
                  .slice(-12)
                  .reverse()
                  .map((h, i) => (
                    <tr key={i}>
                      <td data-l="Fecha">
                        {new Date(h.d).toLocaleString('es-MX', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td data-l="Juego">{categoryName(h.c)}</td>
                      <td data-l="Resultado" className="n">
                        {h.s} de {h.t}
                      </td>
                      <td data-l="Estrellas">
                        {[1, 2, 3].map((n) => (
                          <StarIcon key={n} on={n <= h.st} size={16} />
                        ))}
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>

        <div className="sec">
          <h3>Perfiles de niños</h3>
          <div className="profile-bar">
            {db.profiles.map((p) => (
              <div
                key={p.id}
                style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}
              >
                <button
                  type="button"
                  className={`pchip${p.id === profile.id ? ' on' : ''}`}
                  onClick={() => onSwitchProfile(p.id)}
                >
                  {p.avatar === 'tito' ? '🐭' : '🦝'} {p.name || 'Sin nombre'}
                </button>
                <button
                  type="button"
                  className="btn warn user-del-btn"
                  aria-label={`Eliminar usuario ${p.name || 'sin nombre'}`}
                  disabled={
                    db.profiles.length === 1 &&
                    !p.name &&
                    p.stars === 0 &&
                    p.hist.length === 0 &&
                    p.found.length === 0
                  }
                  onClick={() => setConfirmDeleteProfile(p)}
                >
                  <Trash2 size={18} aria-hidden="true" />
                  <span>Eliminar</span>
                </button>
              </div>
            ))}
          </div>
          <div className="field">
            <input
              type="text"
              maxLength={20}
              placeholder="Nuevo perfil (nombre)"
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
            />
            <select
              aria-label="Personaje"
              value={newAvatar}
              onChange={(e) => setNewAvatar(e.target.value as 'mapi' | 'tito')}
            >
              <option value="mapi">🦝 Mapi</option>
              <option value="tito">🐭 Tito</option>
            </select>
            <button
              type="button"
              className="btn alt"
              onClick={() => {
                if (!newProfileName.trim()) return;
                onCreateProfile(newProfileName.trim(), newAvatar);
                setNewProfileName('');
              }}
            >
              Agregar perfil
            </button>
          </div>
        </div>

        <div className="sec">
          <h3>Ajustes</h3>
          <div className="field">
            <label htmlFor="setName" style={{ minWidth: 150, fontWeight: 600 }}>
              Nombre
            </label>
            <input
              id="setName"
              type="text"
              maxLength={20}
              value={profile.name}
              onChange={(e) => onUpdateProfile({ name: e.target.value.trimStart() })}
              onBlur={(e) => onUpdateProfile({ name: e.target.value.trim() })}
            />
          </div>

          <div
            className="field"
            style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 4 }}
          >
            <span style={{ fontWeight: 600 }}>Enseñar números hasta</span>
            <div className="presets">
              {PRESETS.map((v) => (
                <button
                  key={v}
                  type="button"
                  className={v === profile.maxNum ? 'on' : ''}
                  onClick={() => applyMax(String(v))}
                >
                  {v.toLocaleString('es-MX')}
                </button>
              ))}
            </div>
            <div className="field" style={{ margin: 0, width: '100%' }}>
              <input
                type="number"
                min={10}
                max={100000}
                inputMode="numeric"
                aria-label="Número máximo"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
              />
              <button type="button" className="btn alt" onClick={() => applyMax(maxInput)}>
                Usar este número
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="setTheme" style={{ minWidth: 150, fontWeight: 600 }}>
              Apariencia
            </label>
            <select
              id="setTheme"
              value={profile.theme}
              onChange={(e) => onUpdateProfile({ theme: e.target.value as ThemePreference })}
            >
              <option value="auto">Automática (según dispositivo)</option>
              <option value="light">Modo claro</option>
              <option value="dark">Modo oscuro</option>
            </select>
          </div>

          <div className="field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 56 }}>
              <input
                type="checkbox"
                checked={profile.voice}
                onChange={(e) => onUpdateProfile({ voice: e.target.checked })}
                style={{ width: 22, height: 22 }}
              />
              <span>Leer las preguntas en voz alta</span>
            </label>
          </div>

          <div className="field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 56 }}>
              <input
                type="checkbox"
                checked={profile.intro}
                onChange={(e) => onUpdateProfile({ intro: e.target.checked })}
                style={{ width: 22, height: 22 }}
              />
              <span>Mostrar la explicación de Mapi y Tito antes de cada juego</span>
            </label>
          </div>

          <div className="field">
            <label htmlFor="voiceVol" style={{ minWidth: 170, fontWeight: 600 }}>
              Volumen de voz ({Math.round(profile.voiceVolume * 100)}%)
            </label>
            <input
              id="voiceVol"
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={profile.voiceVolume}
              onChange={(e) => onUpdateProfile({ voiceVolume: Number(e.target.value) })}
              style={{ flex: '1 1 200px', minHeight: 44 }}
            />
          </div>

          <div className="field">
            <label htmlFor="sfxVol" style={{ minWidth: 170, fontWeight: 600 }}>
              Volumen de efectos ({Math.round(profile.sfxVolume * 100)}%)
            </label>
            <input
              id="sfxVol"
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={profile.sfxVolume}
              onChange={(e) => onUpdateProfile({ sfxVolume: Number(e.target.value) })}
              style={{ flex: '1 1 200px', minHeight: 44 }}
            />
          </div>

          <div className="field">
            <label htmlFor="setVoiceName" style={{ minWidth: 150, fontWeight: 600 }}>
              Voz
            </label>
            <select
              id="setVoiceName"
              value={profile.voiceName}
              onChange={(e) => onUpdateProfile({ voiceName: e.target.value })}
            >
              <option value="">Automática (español latinoamericano natural)</option>
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} · {v.lang}
                </option>
              ))}
            </select>
            <button type="button" className="btn alt" onClick={onTestVoice}>
              Probar voz
            </button>
          </div>

          {voices.length === 0 && (
            <p className="small" role="status">
              {TEXTS.voiceWarnNoSpanish}
            </p>
          )}

          <div className="field">
            <button type="button" className="btn alt" onClick={onExportJson}>
              Exportar progreso (.json)
            </button>
            <label className="btn alt" style={{ cursor: 'pointer' }}>
              Importar progreso (.json)
              <input
                type="file"
                accept="application/json"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    await onImportJson(file);
                    setStatusMsg('Progreso importado correctamente.');
                  } catch (err) {
                    setStatusMsg((err as Error).message);
                  }
                }}
              />
            </label>
          </div>

          <div className="sec">
            <h3>Respaldo en la nube (opcional)</h3>
            <p className="small">
              Funciona sin internet y sincroniza al reconectar si conectas tu proyecto de Supabase.
            </p>
            <div className="field">
              <input
                type="text"
                placeholder="URL Supabase (https://xxx.supabase.co)"
                value={syncUrl}
                onChange={(e) => setSyncUrl(e.target.value)}
              />
              <input
                type="text"
                placeholder="Anon Key"
                value={syncKey}
                onChange={(e) => setSyncKey(e.target.value)}
              />
              <input
                type="password"
                placeholder="Token de sesión"
                value={syncToken}
                onChange={(e) => setSyncToken(e.target.value)}
              />
            </div>
            <div className="field">
              <button
                type="button"
                className="btn alt"
                onClick={() => {
                  onConfigureSync({
                    enabled: Boolean(syncUrl && syncKey && syncToken),
                    url: syncUrl,
                    anonKey: syncKey,
                    accessToken: syncToken
                  });
                  setStatusMsg('Configuración de respaldo guardada.');
                }}
              >
                Guardar conexión
              </button>
              <button
                type="button"
                className="btn alt"
                onClick={async () => {
                  try {
                    setStatusMsg(await onPushSync());
                  } catch (err) {
                    setStatusMsg((err as Error).message);
                  }
                }}
              >
                Subir respaldo
              </button>
              <button
                type="button"
                className="btn alt"
                onClick={async () => {
                  try {
                    setStatusMsg(await onPullSync());
                  } catch (err) {
                    setStatusMsg((err as Error).message);
                  }
                }}
              >
                Descargar respaldo
              </button>
            </div>
          </div>

          <div className="sec">
            <h3>Licencia y publicación en App Store / Google Play</h3>
            <p className="small">
              Diseñada para la categoría infantil: sin anuncios ni rastreo. Las compras viven aquí,
              protegidas por la puerta para adultos. Estado actual:{' '}
              <b>{getStoreEntitlement().isPro ? 'Acceso completo activo' : 'Versión gratuita'}</b>.
            </p>
            <div className="store-grid">
              {STORE_PRODUCTS.map((prod) => (
                <div key={prod.id} className="store-plan">
                  <b>{prod.title}</b>
                  <span className="store-price">{prod.priceLabel}</span>
                  <span className="small">{prod.description}</span>
                </div>
              ))}
            </div>
            <div className="field">
              <button
                type="button"
                className="btn alt"
                onClick={async () => setStatusMsg(await restoreNativePurchases())}
              >
                Restaurar compras
              </button>
            </div>
          </div>

          {statusMsg && (
            <p className="small" role="status" style={{ fontWeight: 600 }}>
              {statusMsg}
            </p>
          )}

          <div className="field" style={{ marginTop: 18 }}>
            <button
              type="button"
              className="btn alt"
              disabled={profile.hist.length === 0}
              onClick={() => setConfirmResetHistory(true)}
            >
              <RotateCcw size={18} aria-hidden="true" />
              <span>Reiniciar historial del juego</span>
            </button>
            <button type="button" className="btn warn" onClick={() => setConfirmReset(true)}>
              Borrar todo el progreso
            </button>
          </div>
          <p className="small">
            <a href="/privacy.html" target="_blank" rel="noopener noreferrer">
              Política de privacidad
            </a>{' '}
            · Cero anuncios y cero rastreadores.
          </p>
        </div>
      </div>

      {confirmResetHistory && (
        <ConfirmModal
          title={TEXTS.parents.resetHistTitle}
          description={TEXTS.parents.resetHistDesc}
          confirmLabel={TEXTS.parents.resetHistYes}
          cancelLabel={TEXTS.parents.cancel}
          onConfirm={() => {
            onResetHistory();
            setConfirmResetHistory(false);
            setStatusMsg('Historial del juego reiniciado.');
          }}
          onCancel={() => setConfirmResetHistory(false)}
        />
      )}

      {confirmReset && (
        <ConfirmModal
          title={TEXTS.parents.resetTitle}
          description={TEXTS.parents.resetDesc}
          confirmLabel={TEXTS.parents.resetYes}
          cancelLabel={TEXTS.parents.cancel}
          onConfirm={() => {
            onResetProfile();
            setConfirmReset(false);
          }}
          onCancel={() => setConfirmReset(false)}
        />
      )}

      {confirmDeleteProfile && (
        <ConfirmModal
          title={`¿Eliminar a ${confirmDeleteProfile.name || 'este usuario'}?`}
          description="Se perderán estrellas, niveles e historial de este usuario. No se puede deshacer."
          confirmLabel="Sí, eliminar"
          cancelLabel={TEXTS.parents.cancel}
          onConfirm={() => {
            onDeleteProfile(confirmDeleteProfile.id);
            setConfirmDeleteProfile(null);
          }}
          onCancel={() => setConfirmDeleteProfile(null)}
        />
      )}
    </section>
  );
}
