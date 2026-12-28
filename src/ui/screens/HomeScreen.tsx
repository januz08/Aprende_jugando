import { useState, type CSSProperties } from 'react';
import { Trophy } from 'lucide-react';
import type { CategoryId, ChildProfile } from '../../core/types';
import { PLAYABLE_CATEGORIES, SURPRISE_META, levelsOf } from '../../core/categories';
import { clampLevel, getStat } from '../../core/round-engine';
import { COLOR_HEX, LAB_MIXES } from '../../data/colors';
import {
  ACCESSORIES,
  STICKER_BADGES,
  computeStreakDays,
  getDailyMissions
} from '../../data/rewards';
import { TEXTS } from '../../i18n/es-419';
import { ZELDA_ASSETS } from '../assets';
import { CharacterPortrait } from '../components/Characters';
import { PaintBlob } from '../components/PaintBlob';
import { StarIcon } from '../components/StarIcon';

export function HomeScreen({
  profile,
  profiles,
  voiceWarning,
  onSetName,
  onSwitchProfile,
  onOpenUserModal,
  onClaimMission,
  onOpenRewards,
  onOpenCategory
}: {
  profile: ChildProfile;
  profiles: ChildProfile[];
  voiceWarning: string | null;
  onSetName: (name: string) => void;
  onSwitchProfile: (id: string) => void;
  onOpenUserModal: () => void;
  onClaimMission: (claimKey: string, rewardStars: number, title: string) => void;
  onOpenRewards: () => void;
  onOpenCategory: (cat: CategoryId | 'lab') => void;
}) {
  const [nameInput, setNameInput] = useState('');
  const [heroArtFailed, setHeroArtFailed] = useState(false);
  const todayStr = new Date().toDateString();
  const todayCount = profile.hist.filter((h) => new Date(h.d).toDateString() === todayStr).length;
  const totalMixes = Object.keys(LAB_MIXES).length;

  const streakDays = computeStreakDays(profile.hist);
  const missions = getDailyMissions(profile);
  const claimable = missions.find((m) => m.done && !m.claimed);
  const nextMission = claimable ?? missions.find((m) => !m.done) ?? missions[missions.length - 1]!;
  const unlockedRewards =
    ACCESSORIES.filter((a) => a.isUnlocked(profile, streakDays)).length +
    STICKER_BADGES.filter((b) => b.isUnlocked(profile, streakDays)).length;
  const totalRewards = ACCESSORIES.length + STICKER_BADGES.length;

  const submitName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onSetName(trimmed);
  };

  return (
    <section id="home" className="screen">
      <div className="profile-bar" aria-label="Perfiles">
        {profiles.length > 1 &&
          profiles.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pchip${p.id === profile.id ? ' on' : ''}`}
              onClick={() => onSwitchProfile(p.id)}
            >
              {p.avatar === 'tito' ? '🐭' : '🦝'} {p.name || 'Jugador'}
            </button>
          ))}
        <button type="button" className="pchip pchip-add" onClick={onOpenUserModal}>
          + {TEXTS.switchUserBtn}
        </button>
      </div>

      {!profile.name && (
        <div className="card welcome">
          <b style={{ flex: '1 1 100%', fontSize: 20 }}>{TEXTS.welcomePrompt}</b>
          <input
            type="text"
            maxLength={20}
            placeholder={TEXTS.welcomePlaceholder}
            autoComplete="off"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitName()}
          />
          <button type="button" className="btn" onClick={submitName}>
            {TEXTS.welcomeOk}
          </button>
        </div>
      )}

      <div className="hero-glade">
        {!heroArtFailed && (
          <img
            className="stage-bg"
            src={ZELDA_ASSETS.meadowBackdrop}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setHeroArtFailed(true)}
          />
        )}
        <span className="hero-glade-scrim" aria-hidden="true" />
        <CharacterPortrait who="mapi" size={76} className="hero-crest" />
        <div className="hero-copy">
          <h2 className="aj-h2">
            {profile.name ? TEXTS.helloName(profile.name) : TEXTS.helloGeneric}
          </h2>
          <p className="sub">
            {todayCount ? TEXTS.todayCount(todayCount) : TEXTS.todayNone}
            {streakDays > 0 && ` · Racha de ${streakDays} ${streakDays === 1 ? 'día' : 'días'}`}
          </p>
        </div>
        <CharacterPortrait who="tito" size={76} className="hero-crest" />
      </div>

      <div className="quest-strip">
        <div className="quest-box">
          <div className="quest-info">
            <span className="quest-kicker">
              Reto de hoy · {missions.filter((m) => m.done).length} de {missions.length}
            </span>
            <b className="quest-title">{nextMission.title}</b>
            <span className="quest-meta">
              Progreso: {nextMission.current} de {nextMission.target} · Premio: +{nextMission.rewardStars} estrellas
            </span>
          </div>
          {claimable ? (
            <button
              type="button"
              className="btn go"
              style={{ fontSize: 18, padding: '10px 18px', minHeight: 56 }}
              onClick={() =>
                onClaimMission(claimable.claimKey, claimable.rewardStars, claimable.title)
              }
            >
              ¡Reclamar +{claimable.rewardStars} ⭐!
            </button>
          ) : (
            <span className="quest-done-note">
              {missions.every((m) => m.claimed) ? '¡Retos de hoy completos!' : 'Sigue jugando'}
            </span>
          )}
        </div>

        <button type="button" className="rewards-cta" onClick={onOpenRewards}>
          <Trophy size={26} aria-hidden="true" />
          <span>
            <b>Premios y disfraces</b>
            <small>
              {unlockedRewards} de {totalRewards} desbloqueados
            </small>
          </span>
        </button>
      </div>

      {voiceWarning && (
        <div className="tip" role="status">
          <b>{voiceWarning}</b>
        </div>
      )}

      <div className="tiles no-select" onContextMenu={(e) => e.preventDefault()}>
        {PLAYABLE_CATEGORIES.map((c) => {
          const stat = getStat(profile, c.id);
          const lvls = levelsOf(c.id, profile.maxNum);
          const lvl = clampLevel(profile, c.id);
          const pct = Math.round(((lvl + 1) / lvls.length) * 100);
          const tileStyle = {
            '--c': c.color,
            ...(c.textColor ? { '--t': c.textColor } : {})
          } as CSSProperties;

          return (
            <button
              key={c.id}
              type="button"
              className="tile"
              data-c={c.id}
              style={tileStyle}
              onClick={() => onOpenCategory(c.id)}
            >
              <span className="g">
                {c.id === 'colores' ? (
                  <>
                    <PaintBlob hex={COLOR_HEX.amarillo} size={40} />
                    <PaintBlob hex={COLOR_HEX.verde} size={40} />
                  </>
                ) : c.id === 'letras' ? (
                  <span className="g-pairs">
                    <span>A - a</span>
                    <span>B - b</span>
                    <span>C - c</span>
                  </span>
                ) : c.id === 'vocales' ? (
                  <span className="g-pairs">
                    <span>A - a</span>
                    <span>E - e</span>
                    <span>I - i</span>
                    <span>O - o</span>
                    <span>U - u</span>
                  </span>
                ) : c.id === 'silabas' ? (
                  <span className="g-pairs">
                    <span>m+a = ma</span>
                    <span>p+e = pe</span>
                    <span>s+i = si</span>
                  </span>
                ) : (
                  c.glyph
                )}
              </span>
              <span>
                <b className="tn">{c.name}</b>
                <span className="lv">{lvls[lvl]}</span>
                <span className="meter">
                  <i style={{ width: `${pct}%` }} />
                </span>
                <span className="st">
                  <StarIcon size={16} /> {stat.stars}
                </span>
              </span>
            </button>
          );
        })}

        {(() => {
          const stat = getStat(profile, SURPRISE_META.id);
          const tileStyle = {
            '--c': SURPRISE_META.color,
            '--t': SURPRISE_META.textColor
          } as CSSProperties;
          return (
            <button
              type="button"
              className="tile"
              data-c="mezcla"
              style={tileStyle}
              onClick={() => onOpenCategory('mezcla')}
            >
              <span className="g">{SURPRISE_META.glyph}</span>
              <span>
                <b className="tn">{SURPRISE_META.name}</b>
                <span className="lv">Un poco de todo</span>
                <span className="meter">
                  <i style={{ width: '100%' }} />
                </span>
                <span className="st">
                  <StarIcon size={16} /> {stat.stars}
                </span>
              </span>
            </button>
          );
        })()}

        <button
          type="button"
          className="tile"
          data-c="lab"
          style={{ '--c': '#2d3a8c' } as CSSProperties}
          onClick={() => onOpenCategory('lab')}
        >
          <span className="g">
            <PaintBlob hex={COLOR_HEX.rojo} size={40} />
            <PaintBlob hex={COLOR_HEX.azul} size={40} />
          </span>
          <span>
            <b className="tn">Mezclar pinturas</b>
            <span className="lv">
              Juego libre · descubiertas {profile.found.length} de {totalMixes}
            </span>
            <span className="meter">
              <i style={{ width: `${Math.round((profile.found.length / totalMixes) * 100)}%` }} />
            </span>
          </span>
        </button>
      </div>
    </section>
  );
}
