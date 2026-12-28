import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import type { AccessoryId } from '../../core/types';
import { categoryName } from '../../core/categories';
import type { RoundState } from '../../core/round-engine';
import { TEXTS } from '../../i18n/es-419';
import { ZELDA_ASSETS } from '../assets';
import { CharacterSprite } from '../components/Characters';
import { StarIcon } from '../components/StarIcon';

export function ResultScreen({
  childName,
  accessory = 'none',
  round,
  stars,
  levelMessage,
  onSoundWin,
  onConfetti,
  onSpeak,
  onAgain,
  onRewards,
  onHome
}: {
  childName: string;
  accessory?: AccessoryId;
  round: RoundState;
  stars: 1 | 2 | 3;
  levelMessage: string;
  onSoundWin: () => void;
  onConfetti: (n: number) => void;
  onSpeak: (text: string) => void;
  onAgain: () => void;
  onRewards: () => void;
  onHome: () => void;
}) {
  const msg = TEXTS.starMsgs[stars];
  const [stageArtFailed, setStageArtFailed] = useState(false);

  useEffect(() => {
    onSoundWin();
    onConfetti(stars * 25);
    onSpeak(
      `${msg} Acertaste ${round.score} de ${round.total}.${levelMessage ? ` ${levelMessage}` : ''}`
    );
  }, []);

  return (
    <section id="result" className="screen">
      <div className="card res">
        <div className={`stage-mini${stageArtFailed ? ' no-art' : ''}`}>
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
              <CharacterSprite who="mapi" accessory={accessory} talking />
            </div>
            <div className="actor c">
              <CharacterSprite who="tito" accessory={accessory} talking />
            </div>
          </div>
        </div>
        <h2 className="aj-h2">{(childName ? `${childName}, ` : '') + msg}</h2>
        <div className="stars">
          {[1, 2, 3].map((i) => (
            <StarIcon key={i} on={i <= stars} size={96} />
          ))}
        </div>
        <div className="score">
          {round.score} de {round.total}
        </div>
        <p className="sub" style={{ marginTop: 8 }}>
          Respuestas correctas al primer intento en {categoryName(round.cat)}.
        </p>
        <div className="dots">
          {round.marks.map((m, i) => (
            <i key={i} className={m} />
          ))}
        </div>
        {levelMessage && <span className="badge">{levelMessage}</span>}
        <div className="row">
          <button type="button" className="btn" onClick={onAgain}>
            {TEXTS.playAgain}
          </button>
          <button type="button" className="btn alt" onClick={onRewards}>
            <Trophy size={18} aria-hidden="true" />
            <span>Ver premios</span>
          </button>
          <button type="button" className="btn alt" onClick={onHome}>
            {TEXTS.chooseAnother}
          </button>
        </div>
      </div>
    </section>
  );
}
