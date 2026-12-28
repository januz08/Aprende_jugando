import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { ChildProfile } from '../../core/types';
import { normalizeProfileName } from '../../services/storage/schema';
import { StarIcon } from './StarIcon';

export function UserSwitcherModal({
  profiles,
  activeProfileId,
  onSelect,
  onCreate,
  onDelete,
  onClose
}: {
  profiles: ChildProfile[];
  activeProfileId: string;
  onSelect: (id: string) => void;
  onCreate: (name: string, avatar: 'mapi' | 'tito') => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<'mapi' | 'tito'>('tito');
  const [pendingDelete, setPendingDelete] = useState<ChildProfile | null>(null);

  const matchedExisting = name.trim()
    ? profiles.find((p) => normalizeProfileName(p.name) === normalizeProfileName(name))
    : undefined;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pendingDelete) setPendingDelete(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, pendingDelete]);

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate(trimmed, avatar);
  };

  if (pendingDelete) {
    const label = pendingDelete.name || 'Jugador';
    const isLast = profiles.length === 1;
    return (
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="deleteUserTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) setPendingDelete(null);
        }}
      >
        <div className="card">
          <h3 id="deleteUserTitle" style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 700 }}>
            ¿Eliminar a {label}?
          </h3>
          <p className="sub">
            {isLast
              ? 'Se borrarán el nombre, las estrellas y todo el avance para empezar desde cero.'
              : 'Se perderán las estrellas, niveles e historial de este usuario. No se puede deshacer.'}
          </p>
          <div className="row" style={{ justifyContent: 'flex-start' }}>
            <button
              type="button"
              className="btn warn"
              onClick={() => {
                onDelete(pendingDelete.id);
                setPendingDelete(null);
              }}
            >
              Sí, eliminar
            </button>
            <button type="button" className="btn alt" onClick={() => setPendingDelete(null)}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="userSwitcherTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card">
        <h3 id="userSwitcherTitle" style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 700 }}>
          Cambiar usuario
        </h3>
        <p className="sub" style={{ marginBottom: 12 }}>
          Elige quién va a jugar. El progreso se guarda mientras no se elimine el usuario.
        </p>

        <div className="user-list">
          {profiles.map((p) => {
            const active = p.id === activeProfileId;
            const isEmptyDefault =
              profiles.length === 1 &&
              !p.name &&
              p.stars === 0 &&
              p.hist.length === 0 &&
              p.found.length === 0;
            const displayName = p.name || 'Jugador';
            return (
              <div key={p.id} className="user-row">
                <button
                  type="button"
                  className={`user-opt${active ? ' on' : ''}`}
                  onClick={() => {
                    onSelect(p.id);
                    onClose();
                  }}
                >
                  <span className="user-opt-main">
                    <span aria-hidden="true" style={{ fontSize: 24 }}>
                      {p.avatar === 'tito' ? '🐭' : '🦝'}
                    </span>
                    <span className="user-opt-name">{displayName}</span>
                  </span>
                  <span className="user-opt-meta">
                    <span className="st">
                      <StarIcon size={16} /> {p.stars}
                    </span>
                    {active && <span className="user-active-tag">Activo</span>}
                  </span>
                </button>
                <button
                  type="button"
                  className="btn warn user-del-btn"
                  disabled={isEmptyDefault}
                  aria-label={`Eliminar usuario ${displayName}`}
                  title={`Eliminar usuario ${displayName}`}
                  onClick={() => setPendingDelete(p)}
                >
                  <Trash2 size={18} aria-hidden="true" />
                  <span className="user-del-text">Eliminar</span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="sec" style={{ marginTop: 18 }}>
          <h4 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700 }}>Nuevo usuario</h4>
          <div className="field">
            <input
              type="text"
              maxLength={20}
              placeholder="Nombre del niño o la niña"
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
          </div>
          {matchedExisting && (
            <p className="small" style={{ margin: '4px 0 8px', fontWeight: 600 }}>
              {matchedExisting.name} ya tiene progreso guardado ({matchedExisting.stars} ⭐). Al
              continuar seguirá con su avance.
            </p>
          )}
          <div className="avatar-pick" role="group" aria-label="Elige un personaje">
            <button
              type="button"
              className={`avatar-btn${avatar === 'mapi' ? ' on' : ''}`}
              onClick={() => setAvatar('mapi')}
            >
              🦝 Mapi
            </button>
            <button
              type="button"
              className={`avatar-btn${avatar === 'tito' ? ' on' : ''}`}
              onClick={() => setAvatar('tito')}
            >
              🐭 Tito
            </button>
          </div>
          <div className="row" style={{ justifyContent: 'flex-start', marginTop: 12 }}>
            <button
              type="button"
              className="btn"
              disabled={!name.trim()}
              onClick={handleCreate}
            >
              {matchedExisting ? 'Continuar con su progreso' : 'Agregar y jugar'}
            </button>
            <button type="button" className="btn alt" onClick={onClose}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
