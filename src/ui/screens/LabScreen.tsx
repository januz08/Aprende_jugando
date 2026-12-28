import { useCallback, useEffect, useState } from 'react';
import type { ChildProfile } from '../../core/types';
import { COLOR_HEX, LAB_MIXES, LAB_POTS, labPairKey, type LabPot } from '../../data/colors';
import { capitalize } from '../../core/utils';
import { TEXTS } from '../../i18n/es-419';
import { haptics } from '../../services/platform/haptics';
import { PaintBlob, QuestionBlob } from '../components/PaintBlob';

export function LabScreen({
  profile,
  onSpeak,
  onStopVoice,
  onSoundOk,
  onConfetti,
  onDiscover,
  onExit
}: {
  profile: ChildProfile;
  onSpeak: (t: string) => void;
  onStopVoice: () => void;
  onSoundOk: () => void;
  onConfetti: (n: number) => void;
  onDiscover: (key: string) => void;
  onExit: () => void;
}) {
  const [a, setA] = useState<LabPot | null>(null);
  const [b, setB] = useState<LabPot | null>(null);

  useEffect(() => {
    onSpeak('Toca dos pinturas para mezclarlas.');
    return () => onStopVoice();
  }, []);

  const potClick = useCallback(
    (c: LabPot) => {
      if (a && b) {
        haptics.tap();
        setA(c);
        setB(null);
        onSpeak(c);
        return;
      }
      if (!a) {
        haptics.tap();
        setA(c);
        onSpeak(c);
        return;
      }
      setB(c);
      if (a === c) {
        haptics.tap();
        onSpeak(`${capitalize(c)} con ${c} sigue siendo ${c}. Prueba con otro color.`);
        return;
      }
      const key = labPairKey(a, c);
      const mix = LAB_MIXES[key];
      if (!mix) return;
      const isNew = !profile.found.includes(key);
      if (isNew) onDiscover(key);
      haptics.success();
      onSoundOk();
      onConfetti(isNew ? 30 : 12);
      onSpeak(
        `${capitalize(a)} y ${c} hacen ${mix.name}.${isNew ? ' ¡Descubriste un color nuevo!' : ''}`
      );
    },
    [a, b, onConfetti, onDiscover, onSoundOk, onSpeak, profile.found]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < LAB_POTS.length) {
        potClick(LAB_POTS[idx]!);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [potClick]);

  const res =
    a && b
      ? a === b
        ? { name: a, hex: COLOR_HEX[a] }
        : (LAB_MIXES[labPairKey(a, b)] ?? null)
      : null;
  const totalMixes = Object.keys(LAB_MIXES).length;

  return (
    <section
      id="labS"
      className="screen no-select"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="card">
        <div className="gbar">
          <button type="button" className="btn alt" onClick={onExit}>
            {TEXTS.quit}
          </button>
          <span className="gc">{TEXTS.freePlaySub}</span>
        </div>

        <div className="mixrow">
          <div className="slot">
            {a ? <PaintBlob hex={COLOR_HEX[a]} size={80} pop /> : <QuestionBlob size={80} />}
          </div>
          <span className="op">+</span>
          <div className="slot">
            {b ? <PaintBlob hex={COLOR_HEX[b]} size={80} pop /> : <QuestionBlob size={80} />}
          </div>
          <span className="op">=</span>
          <div className="slot">
            {res ? <PaintBlob hex={res.hex} size={110} pop /> : <QuestionBlob size={110} />}
          </div>
        </div>

        <p className="mixname" aria-live="polite">
          {res
            ? a === b
              ? `${capitalize(a!)} con ${b} sigue siendo ${a}`
              : `${capitalize(a!)} + ${b} = ${res.name}`
            : a
              ? 'Ahora toca otra pintura'
              : 'Toca dos pinturas para mezclarlas'}
        </p>

        <div className="pots">
          {LAB_POTS.map((c) => (
            <button
              key={c}
              type="button"
              className={`pot${c === a || c === b ? ' sel' : ''}`}
              onClick={() => potClick(c)}
            >
              <PaintBlob hex={COLOR_HEX[c]} size={70} />
              <span>{c}</span>
            </button>
          ))}
        </div>

        <p className="sub" style={{ textAlign: 'center', marginTop: 16 }}>
          Mezclas descubiertas: {profile.found.length} de {totalMixes}
        </p>

        <div className="flist">
          {Object.entries(LAB_MIXES)
            .filter(([k]) => profile.found.includes(k))
            .map(([k, v]) => {
              const [c1, c2] = k.split('+') as [LabPot, LabPot];
              return (
                <span key={k} className="fchip">
                  <PaintBlob hex={COLOR_HEX[c1]} size={22} />+
                  <PaintBlob hex={COLOR_HEX[c2]} size={22} />=
                  <PaintBlob hex={v.hex} size={26} /> {v.name}
                </span>
              );
            })}
        </div>
      </div>
    </section>
  );
}
