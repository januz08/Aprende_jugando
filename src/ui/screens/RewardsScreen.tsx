import { useState } from 'react';
import { Lock } from 'lucide-react';
import type { AccessoryId, ChildProfile } from '../../core/types';
import { ACCESSORIES, STICKER_BADGES, computeStreakDays } from '../../data/rewards';
import { TEXTS } from '../../i18n/es-419';
import { haptics } from '../../services/platform/haptics';
import { ZELDA_ASSETS } from '../assets';
import { CharacterSprite } from '../components/Characters';

export function RewardsScreen({
  profile,
  onEquipAccessory,
  onSoundOk,
  onConfetti,
  onSpeak,
  onBack
}: {
  profile: ChildProfile;
  onEquipAccessory: (accessory: AccessoryId) => void;
  onSoundOk: () => void;
  onConfetti: (n: number) => void;
  onSpeak: (text: string) => void;
  onBack: () => void;
}) {
  const streak = computeStreakDays(profile.hist);
  const [stageArtFailed, setStageArtFailed] = useState(false);
  const unlockedAccCount = ACCESSORIES.filter((a) => a.isUnlocked(profile, streak)).length;
  const unlockedBadgesCount = STICKER_BADGES.filter((b) => b.isUnlocked(profile, streak)).length;

  return (
    <section id="rewards" className="screen">
      <div className="card">
        <div className="gbar">
          <button type="button" className="btn alt" onClick={onBack}>
            {TEXTS.back}
          </button>
          <span className="gc">
            Premios de {profile.name || 'tu jugador'} · {unlockedAccCount + unlockedBadgesCount} de{' '}
            {ACCESSORIES.length + STICKER_BADGES.length}
          </span>
        </div>

        <div className="rewards-hero">
          <div className={`stage-mini rewards-stage${stageArtFailed ? ' no-art' : ''}`}>
            {!stageArtFailed && (
              <img
                className="stage-bg"
                src={ZELDA_ASSETS.stageGlade}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={() => setStageArtFailed(true)}
              />
            )}
            <span className="stage-scrim" aria-hidden="true" />
            <div className="cheer">
              <div className="actor m">
                <CharacterSprite who="mapi" accessory={profile.equippedAccessory} />
              </div>
              <div className="actor c">
                <CharacterSprite who="tito" accessory={profile.equippedAccessory} />
              </div>
            </div>
          </div>
          <h2 className="aj-h2" style={{ textAlign: 'center' }}>
            Viste a Mapi y Tito
          </h2>
          <p className="sub" style={{ textAlign: 'center', marginBottom: 8 }}>
            Junta estrellas y cumple retos para desbloquear accesorios y medallas.
          </p>
        </div>

        <div className="sec">
          <h3>Accesorios ({unlockedAccCount} de {ACCESSORIES.length})</h3>
          <div className="rewards-grid">
            {ACCESSORIES.map((item) => {
              const unlocked = item.isUnlocked(profile, streak);
              const equipped = profile.equippedAccessory === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`reward-card${unlocked ? '' : ' locked'}${equipped ? ' equipped' : ''}`}
                  onClick={() => {
                    if (!unlocked) {
                      haptics.tap();
                      onSpeak(`Para desbloquear ${item.name}, ${item.unlockText}.`);
                      return;
                    }
                    haptics.success();
                    onSoundOk();
                    onConfetti(14);
                    onEquipAccessory(item.id);
                    onSpeak(
                      item.id === 'none'
                        ? 'Mapi y Tito están listos para jugar.'
                        : `¡Qué genial se ven con ${item.name}!`
                    );
                  }}
                >
                  <span className="reward-emoji" aria-hidden="true">
                    {item.emoji}
                  </span>
                  <span className="reward-title">{item.name}</span>
                  <span className="reward-sub">
                    {equipped ? (
                      'Usando ahora'
                    ) : unlocked ? (
                      'Toca para poner'
                    ) : (
                      <>
                        <Lock size={13} aria-hidden="true" /> {item.unlockText}
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="sec">
          <h3>Álbum de medallas ({unlockedBadgesCount} de {STICKER_BADGES.length})</h3>
          <div className="rewards-grid">
            {STICKER_BADGES.map((badge) => {
              const unlocked = badge.isUnlocked(profile, streak);
              return (
                <div
                  key={badge.id}
                  className={`reward-card static${unlocked ? ' badge-on' : ' locked'}`}
                >
                  <span className="reward-emoji" aria-hidden="true">
                    {badge.emoji}
                  </span>
                  <span className="reward-title">{badge.title}</span>
                  <span className="reward-sub">
                    {unlocked ? badge.description : (
                      <>
                        <Lock size={13} aria-hidden="true" /> {badge.description}
                      </>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
