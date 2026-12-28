import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Volume2 } from 'lucide-react';
import type { ChildProfile, OptionValue, Speaker } from '../../core/types';
import { categoryName, levelsOf } from '../../core/categories';
import {
  assignOptionColors,
  avoidRepeatedAnswerIndex,
  clampLevel,
  generateQuestionForRound,
  reshuffleOptions,
  type ActiveQuestion,
  type RoundState
} from '../../core/round-engine';
import { pick } from '../../core/utils';
import { COLOR_HEX, type ColorName } from '../../data/colors';
import { TEXTS } from '../../i18n/es-419';
import { syllableOptionCue } from '../../i18n/syllables-es';
import { haptics } from '../../services/platform/haptics';
import { CharacterPortrait } from '../components/Characters';
import { PaintBlob } from '../components/PaintBlob';
import { QuestionVisual } from '../components/QuestionVisual';

export function GameScreen({
  profile,
  round,
  onSpeak,
  onSpeakNow,
  onPrefetchLines,
  onStopVoice,
  onSoundOk,
  onSoundBad,
  onConfetti,
  onSaveProfile,
  onQuit,
  onFinish
}: {
  profile: ChildProfile;
  round: RoundState;
  onSpeak: (text: string, role?: 'narrator' | 'mapi' | 'tito') => void;
  onSpeakNow: (
    text: string,
    onEnd?: () => void,
    rate?: number,
    role?: 'narrator' | 'mapi' | 'tito'
  ) => void;
  onPrefetchLines?: (lines: ReadonlyArray<readonly [Speaker, string]>) => void;
  onStopVoice: () => void;
  onSoundOk: () => void;
  onSoundBad: () => void;
  onConfetti: (count: number) => void;
  onSaveProfile: () => void;
  onQuit: () => void;
  onFinish: () => void;
}) {
  const [active, setActive] = useState<ActiveQuestion>(() =>
    generateQuestionForRound(profile, round)
  );
  const [optColors, setOptColors] = useState<string[]>(() =>
    assignOptionColors(active.opts, active.question.ans, null)
  );
  const lastAnsColorRef = useRef<string | null>(null);
  const recentAnsIdxRef = useRef<number[]>([]);
  const [shift, setShift] = useState(0);
  const [locked, setLocked] = useState(false);
  const [wrongSet, setWrongSet] = useState<Set<string>>(new Set());
  const [rightVal, setRightVal] = useState<string | null>(null);
  const [hintVal, setHintVal] = useState<string | null>(null);
  const [feedback, setFeedback] = useState({ text: '', isTry: false });
  const [inRoundStreak, setInRoundStreak] = useState(0);
  const [speakingMode, setSpeakingMode] = useState<'none' | 'say' | 'explain'>('none');
  const [showExplain, setShowExplain] = useState(false);
  const [overrideVis, setOverrideVis] = useState(active.question.vis);
  const optsRef = useRef<HTMLDivElement>(null);
  const stepTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const idx = active.opts.map(String).indexOf(String(active.question.ans));
    if (idx >= 0) {
      lastAnsColorRef.current = optColors[idx] ?? null;
      recentAnsIdxRef.current = [...recentAnsIdxRef.current, idx].slice(-2);
    }
  }, [active, optColors, shift]);

  const clearStepTimer = () => {
    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  };

  useEffect(() => clearStepTimer, []);

  const loadNext = useCallback(() => {
    if (round.index >= round.total) {
      onFinish();
      return;
    }
    const next = generateQuestionForRound(profile, round);
    next.opts = avoidRepeatedAnswerIndex(next.opts, next.question.ans, recentAnsIdxRef.current);
    const nextColors = assignOptionColors(
      next.opts,
      next.question.ans,
      lastAnsColorRef.current
    );
    setActive(next);
    setOptColors(nextColors);
    setOverrideVis(next.question.vis);
    setShift(0);
    setLocked(false);
    setWrongSet(new Set());
    setRightVal(null);
    setHintVal(null);
    setFeedback({ text: '', isTry: false });
  }, [onFinish, profile, round]);

  useEffect(() => {
    setSpeakingMode('none');
    setShowExplain(false);
    const q = active.question;
    const t = window.setTimeout(() => onSpeak(q.say, 'mapi'), 60);
    let pf: number | null = null;
    if (onPrefetchLines) {
      const batch: Array<readonly [Speaker, string]> = [];
      if (q.explain) batch.push(['c', q.explain]);
      if (q.okSay) batch.push(['c', q.okSay]);
      if (q.cat === 'silabas') {
        for (const o of active.opts) {
          batch.push(['m', syllableOptionCue(String(o))]);
        }
      }
      if (batch.length) {
        pf = window.setTimeout(() => onPrefetchLines(batch), 500);
      }
    }
    return () => {
      window.clearTimeout(t);
      if (pf !== null) window.clearTimeout(pf);
    };
  }, [active]);

  useEffect(() => {
    if (shift === 0 || !onPrefetchLines || active.question.cat !== 'silabas') return;
    onPrefetchLines(active.opts.map((o) => ['m', syllableOptionCue(String(o))] as const));
  }, [shift, active, onPrefetchLines]);

  const handleAnswer = useCallback(
    (val: OptionValue) => {
      const valStr = String(val);
      if (locked || wrongSet.has(valStr)) return;
      const q = active.question;
      const stat = profile.stats[q.cat] ?? {
        lvl: 0,
        rounds: 0,
        ans: 0,
        ok: 0,
        stars: 0,
        best: 0,
        seen: []
      };

      if (valStr === String(q.ans)) {
        setLocked(true);
        setRightVal(valStr);
        const firstTry = active.tries === 0;
        const nextStreak = firstTry ? inRoundStreak + 1 : 0;
        setInRoundStreak(nextStreak);
        stat.ans += 1;
        if (firstTry) {
          stat.ok += 1;
          round.score += 1;
        }
        profile.stats[q.cat] = stat;
        round.marks.push(firstTry ? 'ok' : 'meh');
        haptics.success();
        onSoundOk();
        onConfetti((firstTry ? 22 : 10) + (nextStreak >= 3 ? 8 : 0));
        const cheer = pick(TEXTS.cheers);
        const streakNote = nextStreak >= 2 ? ` · ${nextStreak} seguidas` : '';
        const fullMsg = `${cheer}${q.okSay ? ` ${q.okSay}` : ''}`;
        setFeedback({ text: `${fullMsg}${streakNote}`, isTry: false });
        if (q.okVis) setOverrideVis(q.okVis);
        onSaveProfile();
        clearStepTimer();
        let advanced = false;
        const advanceNow = (delayMs: number) => {
          if (advanced) return;
          clearStepTimer();
          stepTimerRef.current = window.setTimeout(() => {
            if (advanced) return;
            advanced = true;
            round.index += 1;
            loadNext();
          }, delayMs);
        };
        if (profile.voice) {
          onSpeakNow(fullMsg, () => advanceNow(550), 0.88, 'tito');
          stepTimerRef.current = window.setTimeout(() => advanceNow(0), 9500);
        } else {
          advanceNow(q.okSay ? 2600 : 1600);
        }
        return;
      }

      active.tries += 1;
      setInRoundStreak(0);
      const nextWrong = new Set(wrongSet).add(valStr);
      setWrongSet(nextWrong);
      haptics.gentleError();
      onSoundBad();

      if (active.tries >= 2) {
        setLocked(true);
        stat.ans += 1;
        profile.stats[q.cat] = stat;
        round.marks.push('no');
        setHintVal(String(q.ans));
        if (q.okVis) setOverrideVis(q.okVis);
        const shown =
          q.showAns ?? (typeof q.ans === 'number' ? q.ans.toLocaleString('es-MX') : String(q.ans));
        setFeedback({ text: TEXTS.secondWrong(shown), isTry: true });
        onSaveProfile();
        clearStepTimer();
        let advanced = false;
        const advanceNow = (delayMs: number) => {
          if (advanced) return;
          clearStepTimer();
          stepTimerRef.current = window.setTimeout(() => {
            if (advanced) return;
            advanced = true;
            round.index += 1;
            loadNext();
          }, delayMs);
        };
        if (profile.voice) {
          onSpeakNow(
            TEXTS.secondWrongSay(q.sayAns ?? String(q.ans), q.okSay),
            () => advanceNow(650),
            0.86,
            'tito'
          );
          stepTimerRef.current = window.setTimeout(() => advanceNow(0), 10500);
        } else {
          advanceNow(q.okSay ? 3000 : 2200);
        }
        return;
      }

      active.excluded.add(valStr);
      setLocked(true);
      setFeedback({ text: TEXTS.tryAgainText, isTry: true });
      onSpeak(TEXTS.tryAgainSay, 'tito');
      clearStepTimer();
      stepTimerRef.current = window.setTimeout(() => {
        reshuffleOptions(active);
        setOptColors(
          assignOptionColors(active.opts, active.question.ans, lastAnsColorRef.current)
        );
        setWrongSet(new Set());
        setShift((s) => s + 1);
        setLocked(false);
      }, 900);
    },
    [
      active,
      inRoundStreak,
      loadNext,
      locked,
      onConfetti,
      onSaveProfile,
      onSoundBad,
      onSoundOk,
      onSpeak,
      onSpeakNow,
      profile,
      round,
      wrongSet
    ]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '5') {
        const opt = active.opts[Number(e.key) - 1];
        if (opt !== undefined) handleAnswer(opt);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const btns = Array.from(
          optsRef.current?.querySelectorAll('button:not(:disabled)') ?? []
        ) as HTMLButtonElement[];
        if (!btns.length) return;
        const cur = btns.indexOf(document.activeElement as HTMLButtonElement);
        const next =
          e.key === 'ArrowRight'
            ? (cur + 1) % btns.length
            : (cur - 1 + btns.length) % btns.length;
        btns[next]?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, handleAnswer]);

  const q = active.question;
  const catLabel =
    (round.cat === 'mezcla' ? 'Sorpresa · ' : '') +
    categoryName(q.cat) +
    ' · ' +
    levelsOf(q.cat, profile.maxNum)[clampLevel(profile, q.cat)];

  return (
    <section
      id="game"
      className="screen no-select"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="card">
        <div className="gbar">
          <button
            type="button"
            className="btn alt"
            onClick={() => {
              clearStepTimer();
              onStopVoice();
              onQuit();
            }}
          >
            {TEXTS.quit}
          </button>
          <span className="gc">{catLabel}</span>
        </div>

        <div className="dots" aria-label={`Pregunta ${round.index + 1} de ${round.total}`}>
          {Array.from({ length: round.total }, (_, i) => (
            <i
              key={i}
              className={`${round.marks[i] ?? ''}${i === round.index ? ' cur' : ''}`}
            />
          ))}
        </div>

        <div className="qrow">
          <p className="qtext">{q.text}</p>
          <div className="qaudio">
            <button
              type="button"
              className={`spk${speakingMode === 'say' ? ' speaking' : ''}`}
              aria-label="Mapi repite la pregunta"
              onClick={() => {
                setSpeakingMode('say');
                onSpeakNow(
                  q.say,
                  () => setSpeakingMode((m) => (m === 'say' ? 'none' : m)),
                  0.84,
                  'mapi'
                );
              }}
            >
              <Volume2 size={28} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`spk-explain${speakingMode === 'explain' ? ' speaking' : ''}`}
              aria-label="Tito te explica la pregunta"
              aria-expanded={showExplain}
              onClick={() => {
                setShowExplain(true);
                setSpeakingMode('explain');
                onSpeakNow(
                  q.explain ?? q.say,
                  () => setSpeakingMode((m) => (m === 'explain' ? 'none' : m)),
                  0.82,
                  'tito'
                );
              }}
            >
              <CharacterPortrait who="tito" size={32} />
              <span>Tito te explica</span>
            </button>
          </div>
        </div>

        {showExplain && (
          <div className="explain-box" role="note" aria-live="polite">
            <div className="explain-head">
              <CharacterPortrait who="tito" size={40} />
              <span className="explain-kicker">Tito te ayuda</span>
            </div>
            <p>{q.explain ?? q.say}</p>
          </div>
        )}

        {overrideVis.type !== 'none' && (
          <div className="vis">
            <QuestionVisual
              key={`${round.index}-${q.key}-${overrideVis.type === 'pile' || overrideVis.type === 'sum' || overrideVis.type === 'multi' ? (overrideVis.equation ?? '') : overrideVis.type}`}
              spec={overrideVis}
              interactiveCount={!locked && (q.cat === 'contar' || q.cat === 'suma' || q.cat === 'resta' || q.cat === 'multi')}
              onCountTap={(n) => {
                haptics.tap();
                onSpeak(String(n), 'mapi');
              }}
              onSpeakCue={
                q.cat === 'silabas'
                  ? (text) => {
                      haptics.tap();
                      onSpeakNow(text, undefined, 0.84, 'mapi');
                    }
                  : undefined
              }
            />
          </div>
        )}

        <div ref={optsRef} id="opts" className={`opts${shift ? ' fresh' : ''}`}>
          {active.opts.map((o, i) => {
            const valStr = String(o);
            const isWrong = wrongSet.has(valStr);
            const isRight = rightVal === valStr;
            const isHint = hintVal === valStr;
            const cls = `${isRight ? ' right' : ''}${isWrong ? ' wrong' : ''}${isHint ? ' hint' : ''}`;

            if (q.kind === 'color') {
              const colorName = valStr as ColorName;
              return (
                <button
                  key={`${shift}-${valStr}`}
                  type="button"
                  className={`opt sw${cls}`}
                  disabled={isWrong || locked}
                  aria-label={colorName}
                  onClick={() => handleAnswer(o)}
                >
                  <PaintBlob hex={COLOR_HEX[colorName]} size={76} />
                </button>
              );
            }

            if (q.kind === 'pair') {
              const [c1, c2] = valStr.split('+') as [ColorName, ColorName];
              return (
                <button
                  key={`${shift}-${valStr}`}
                  type="button"
                  className={`opt sw${cls}`}
                  disabled={isWrong || locked}
                  aria-label={`${c1} y ${c2}`}
                  onClick={() => handleAnswer(o)}
                >
                  <PaintBlob hex={COLOR_HEX[c1]} size={56} />
                  <span className="plus">+</span>
                  <PaintBlob hex={COLOR_HEX[c2]} size={56} />
                </button>
              );
            }

            const label = typeof o === 'number' ? o.toLocaleString('es-MX') : valStr;
            const optStyle = {
              '--o': optColors[i] ?? '#2e6fd9',
              ...(label.length > 4 ? { fontSize: 'clamp(26px,5.4vw,38px)', whiteSpace: 'nowrap' } : {})
            } as CSSProperties;

            if (q.cat === 'silabas') {
              const cue = syllableOptionCue(valStr);
              return (
                <div key={`${shift}-${valStr}`} className="opt-wrap">
                  <button
                    type="button"
                    className={`opt${cls}`}
                    disabled={isWrong || locked}
                    style={optStyle}
                    onClick={() => handleAnswer(o)}
                  >
                    {label}
                  </button>
                  <button
                    type="button"
                    className="opt-spk"
                    aria-label={`Escuchar ${cue}`}
                    disabled={isWrong}
                    onClick={() => {
                      haptics.tap();
                      onSpeakNow(cue, undefined, 0.84, 'mapi');
                    }}
                  >
                    <Volume2 size={20} aria-hidden="true" />
                  </button>
                </div>
              );
            }

            return (
              <button
                key={`${shift}-${valStr}`}
                type="button"
                className={`opt${cls}`}
                disabled={isWrong || locked}
                style={optStyle}
                onClick={() => handleAnswer(o)}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className={`fb${feedback.isTry ? ' try' : ''}`} aria-live="polite">
          {feedback.text}
        </div>
      </div>
    </section>
  );
}
