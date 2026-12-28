import { useEffect, useMemo, useRef, useState } from 'react';
import type { AccessoryId, CategoryId, Speaker } from '../../core/types';
import { categoryName } from '../../core/categories';
import { buildIntroScript } from '../../data/intro-scripts';
import { TEXTS } from '../../i18n/es-419';
import { ZELDA_ASSETS } from '../assets';
import { CharacterPortrait, CharacterSprite } from '../components/Characters';
import { QuestionVisual } from '../components/QuestionVisual';

export function IntroScreen({
  cat,
  level,
  childName,
  accessory = 'none',
  alreadyGreeted,
  voiceEnabled,
  voiceName,
  voiceVolume,
  onSpeakLine,
  onPrefetchLines,
  onStopVoice,
  onBack,
  onPlay
}: {
  cat: CategoryId | 'lab';
  level: number;
  childName: string;
  accessory?: AccessoryId;
  alreadyGreeted: boolean;
  voiceEnabled: boolean;
  voiceName: string;
  voiceVolume: number;
  onSpeakLine: (text: string, speaker: Speaker, onEnd: () => void) => void;
  onPrefetchLines?: (lines: ReadonlyArray<readonly [Speaker, string]>) => void;
  onStopVoice: () => void;
  onBack: () => void;
  onPlay: () => void;
}) {
  const script = useMemo(
    () => buildIntroScript(cat, level, childName, alreadyGreeted),
    [cat, level, childName, alreadyGreeted]
  );

  const [lineIdx, setLineIdx] = useState(0);
  const [talking, setTalking] = useState<Speaker | null>(null);
  const [ready, setReady] = useState(false);
  const [runId, setRunId] = useState(0);
  const [stageArtFailed, setStageArtFailed] = useState(false);
  const tokenRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!onPrefetchLines || script.lines.length <= 1) return;
    const t = window.setTimeout(() => {
      onPrefetchLines(script.lines.slice(1));
    }, 250);
    return () => window.clearTimeout(t);
  }, [onPrefetchLines, script]);

  useEffect(() => {
    const tok = ++tokenRef.current;
    setReady(false);
    setLineIdx(0);
    let idx = 0;

    const step = () => {
      if (tok !== tokenRef.current) return;
      if (idx >= script.lines.length) {
        setTalking(null);
        setReady(true);
        return;
      }
      setLineIdx(idx);
      const [who, text] = script.lines[idx]!;
      idx++;
      setTalking(who);
      onSpeakLine(text, who, () => {
        if (tok !== tokenRef.current) return;
        setTalking(null);
        timerRef.current = window.setTimeout(step, 260);
      });
    };

    timerRef.current = window.setTimeout(step, 80);
    return () => {
      tokenRef.current++;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      onStopVoice();
    };
  }, [runId, script, voiceEnabled, voiceName, voiceVolume]);

  const currentLine = script.lines[lineIdx] ?? script.lines[0]!;
  const [speaker, text] = currentLine;

  return (
    <section id="intro" className="screen">
      <div className="card">
        <div className="gbar">
          <button
            type="button"
            className="btn alt"
            onClick={() => {
              tokenRef.current++;
              onStopVoice();
              onBack();
            }}
          >
            {TEXTS.back}
          </button>
          <span className="gc">{cat === 'lab' ? 'Mezclar pinturas' : categoryName(cat)}</span>
          <button
            type="button"
            className="btn alt"
            onClick={() => {
              tokenRef.current++;
              onStopVoice();
              onPlay();
            }}
          >
            {TEXTS.skip}
          </button>
        </div>

        <div className={`stage${stageArtFailed ? ' no-art' : ''}`}>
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
          <span className="sunb" aria-hidden="true" />
          <div
            key={lineIdx}
            className={`bubble say ${speaker === 'm' ? 'from-m' : 'from-c'}`}
            aria-live="polite"
          >
            <div className="speaker-row">
              <CharacterPortrait who={speaker === 'm' ? 'mapi' : 'tito'} size={42} />
              <span className="who">{speaker === 'm' ? 'Mapi el mapache' : 'Tito la zarigüeya'}</span>
            </div>
            <p>{text}</p>
            <div className="demo">
              <QuestionVisual spec={script.demo} />
            </div>
          </div>
          <div className="actors">
            <div className={`actor m${talking === 'm' ? ' talk' : ''}`}>
              <CharacterSprite who="mapi" accessory={accessory} talking={talking === 'm'} />
            </div>
            <div className={`actor c${talking === 'c' ? ' talk' : ''}`}>
              <CharacterSprite who="tito" accessory={accessory} talking={talking === 'c'} />
            </div>
          </div>
        </div>

        <div className="row">
          <button
            type="button"
            className="btn alt"
            onClick={() => {
              onStopVoice();
              setRunId((r) => r + 1);
            }}
          >
            {TEXTS.listenAgain}
          </button>
          <button
            type="button"
            className={`btn go${ready ? ' ready' : ''}`}
            onClick={() => {
              tokenRef.current++;
              onStopVoice();
              onPlay();
            }}
          >
            {TEXTS.playBtn}
          </button>
        </div>
      </div>
    </section>
  );
}
