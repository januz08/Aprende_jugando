import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { VisualSpec } from '../../core/types';
import { COLOR_HEX } from '../../data/colors';
import { PaintBlob, QuestionBlob } from './PaintBlob';

function Pile({
  emoji,
  count,
  goneFrom = Infinity,
  interactive = false,
  offset = 0,
  onCountTap
}: {
  emoji: string;
  count: number;
  goneFrom?: number;
  interactive?: boolean;
  offset?: number;
  onCountTap?: (n: number) => void;
}) {
  const [counted, setCounted] = useState<number[]>([]);

  if (!interactive) {
    return (
      <div className="pile">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={`it${i >= goneFrom ? ' gone' : ''}`}>
            {emoji}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="pile">
      {Array.from({ length: count }, (_, i) => {
        const isGone = i >= goneFrom;
        const order = counted.indexOf(i);
        const isMarked = order >= 0;
        if (isGone) {
          return (
            <span key={i} className="it gone" aria-hidden="true">
              {emoji}
            </span>
          );
        }
        return (
          <button
            key={i}
            type="button"
            className={`it it-tap${isMarked ? ' counted' : ''}`}
            aria-label={isMarked ? `Contado ${order + 1 + offset}` : 'Tocar para contar'}
            onClick={() => {
              if (isMarked) {
                setCounted((prev) => prev.filter((x) => x !== i));
                return;
              }
              const nextOrder = counted.length + 1 + offset;
              setCounted((prev) => [...prev, i]);
              onCountTap?.(nextOrder);
            }}
          >
            <span>{emoji}</span>
            {isMarked && <b className="it-num">{order + 1 + offset}</b>}
          </button>
        );
      })}
    </div>
  );
}

export function QuestionVisual({
  spec,
  interactiveCount = false,
  onCountTap,
  onSpeakCue
}: {
  spec: VisualSpec;
  interactiveCount?: boolean;
  onCountTap?: (n: number) => void;
  onSpeakCue?: (text: string) => void;
}) {
  const [totalCounted, setTotalCounted] = useState<Map<string, number>>(() => new Map());

  const handleGroupTap = (id: string) => {
    const nextNum = totalCounted.has(id) ? totalCounted.get(id)! : totalCounted.size + 1;
    setTotalCounted((prev) => {
      const copy = new Map(prev);
      if (copy.has(id)) {
        copy.delete(id);
      } else {
        copy.set(id, copy.size + 1);
      }
      return copy;
    });
    if (!totalCounted.has(id)) {
      onCountTap?.(nextNum);
    }
  };

  const renderInteractivePile = (keyPrefix: string, emoji: string, count: number, goneFrom = Infinity) => (
    <div className="pile">
      {Array.from({ length: count }, (_, i) => {
        const isGone = i >= goneFrom;
        if (isGone) {
          return (
            <span key={i} className="it gone" aria-hidden="true">
              {emoji}
            </span>
          );
        }
        const id = `${keyPrefix}-${i}`;
        const num = totalCounted.get(id);
        return (
          <button
            key={i}
            type="button"
            className={`it it-tap${num ? ' counted' : ''}`}
            aria-label={num ? `Número ${num}` : 'Tocar para contar'}
            onClick={() => handleGroupTap(id)}
          >
            <span>{emoji}</span>
            {num && <b className="it-num">{num}</b>}
          </button>
        );
      })}
    </div>
  );

  switch (spec.type) {
    case 'none':
      return null;
    case 'pile':
      return (
        <>
          {interactiveCount
            ? renderInteractivePile('p', spec.emoji, spec.count, spec.goneFrom)
            : <Pile emoji={spec.emoji} count={spec.count} goneFrom={spec.goneFrom} />}
          {spec.equation && <div className="eqn">{spec.equation}</div>}
          {interactiveCount && (
            <div className="count-hint" aria-live="polite">
              {totalCounted.size > 0
                ? `Llevas contados: ${totalCounted.size}`
                : 'Toca cada dibujito para contar'}
            </div>
          )}
        </>
      );
    case 'sum':
      return (
        <>
          {interactiveCount
            ? renderInteractivePile('a', spec.emoji, spec.a)
            : <Pile emoji={spec.emoji} count={spec.a} />}
          <span className="op">+</span>
          {interactiveCount
            ? renderInteractivePile('b', spec.emoji, spec.b)
            : <Pile emoji={spec.emoji} count={spec.b} />}
          <div className="eqn">{spec.equation}</div>
          {interactiveCount && (
            <div className="count-hint" aria-live="polite">
              {totalCounted.size > 0
                ? `Llevas contados: ${totalCounted.size}`
                : 'Toca cada dibujito para contar'}
            </div>
          )}
        </>
      );
    case 'multi':
      return (
        <>
          {Array.from({ length: spec.groups }, (_, g) => (
            <div key={g} className="group">
              {interactiveCount
                ? renderInteractivePile(`g${g}`, spec.emoji, spec.perGroup)
                : <Pile emoji={spec.emoji} count={spec.perGroup} />}
            </div>
          ))}
          <div className="eqn">{spec.equation}</div>
          {interactiveCount && (
            <div className="count-hint" aria-live="polite">
              {totalCounted.size > 0
                ? `Llevas contados: ${totalCounted.size}`
                : 'Toca cada dibujito para contar'}
            </div>
          )}
        </>
      );
    case 'sequence':
      return (
        <div className="seq">
          {spec.items.map((item, i) => (
            <b key={i} className={item === '?' ? 'q' : ''}>
              {spec.answerLabel && i === spec.answerIndex ? spec.answerLabel : item}
            </b>
          ))}
        </div>
      );
    case 'equation': {
      const tokens = spec.text.includes(' · ') ? spec.text.split(' · ') : null;
      if (tokens) {
        return (
          <div className="eqn eqn-tokens">
            {tokens.map((tok, i) => (
              <span key={i} className="eqn-tok">
                {tok}
              </span>
            ))}
          </div>
        );
      }
      return <div className={`eqn${spec.text.length > 14 ? ' wide' : ''}`}>{spec.text}</div>;
    }
    case 'glyph':
      return <div className={`glyph${spec.value.length > 2 ? ' pair' : ''}`}>{spec.value}</div>;
    case 'picture':
      return <div className="pic">{spec.emoji}</div>;
    case 'word': {
      const cue =
        spec.sayWord && spec.sayParts
          ? `${spec.sayWord}. En pedacitos: ${spec.sayParts}.`
          : spec.sayWord;
      return (
        <>
          {onSpeakCue && cue ? (
            <button
              type="button"
              className="pic pic-tap"
              aria-label={`Escuchar ${spec.sayWord ?? 'palabra'} en pedacitos`}
              onClick={() => onSpeakCue(cue)}
            >
              <span>{spec.emoji}</span>
              <span className="pic-spk" aria-hidden="true">
                <Volume2 size={18} />
              </span>
            </button>
          ) : (
            <div className="pic">{spec.emoji}</div>
          )}
          <div className="word">{spec.masked}</div>
          {onSpeakCue && cue && (
            <div className="count-hint">Toca el dibujo para escucharlo despacito</div>
          )}
        </>
      );
    }
    case 'syllable-mix': {
      const renderTile = (label: string, cue?: string, cls?: string) => {
        if (onSpeakCue && cue && label !== '?') {
          return (
            <button
              type="button"
              className={`seq-tap${cls ? ` ${cls}` : ''}`}
              aria-label={`Escuchar ${cue}`}
              onClick={() => onSpeakCue(cue)}
            >
              <span>{label}</span>
              <Volume2 size={16} className="seq-spk" aria-hidden="true" />
            </button>
          );
        }
        return <b className={cls}>{label}</b>;
      };
      const hasCue = Boolean(onSpeakCue && (spec.sayLeft || spec.sayRight || spec.sayResult));
      return (
        <>
          <div className="seq">
            {renderTile(spec.left, spec.sayLeft, spec.left === '?' ? 'q' : undefined)}
            <span className="op">+</span>
            {renderTile(spec.right, spec.sayRight, spec.right === '?' ? 'q' : undefined)}
            <span className="op">=</span>
            {renderTile(
              spec.result ?? '?',
              spec.sayResult,
              spec.result ? (spec.left === '?' || spec.right === '?' ? '' : 'ok') : 'q'
            )}
          </div>
          {hasCue && <div className="count-hint">Toca cada cuadrito para escuchar su sonido</div>}
        </>
      );
    }
    case 'color-target':
      return (
        <>
          <div className="pic">
            <PaintBlob hex={spec.hex} size={120} />
          </div>
          <div className="mixlab">{spec.label}</div>
        </>
      );
    case 'color-mix':
      return (
        <>
          <div className="mix">
            {spec.reverse ? (
              <>
                <PaintBlob hex={spec.rHex ?? COLOR_HEX.verde} size={66} />
                <span className="op">=</span>
                <PaintBlob hex={spec.aHex} size={56} />
                <span className="op">+</span>
                <PaintBlob hex={spec.bHex} size={56} />
              </>
            ) : (
              <>
                <PaintBlob hex={spec.aHex} size={66} />
                <span className="op">+</span>
                <PaintBlob hex={spec.bHex} size={66} />
                <span className="op">=</span>
                {spec.rHex ? <PaintBlob hex={spec.rHex} size={78} pop /> : <QuestionBlob size={84} />}
              </>
            )}
          </div>
          {spec.label && <div className="mixlab">{spec.label}</div>}
        </>
      );
    case 'demo-count':
      return (
        <>
          <Pile emoji={spec.emoji} count={spec.count} />
          <span className="op">→</span>
          <span className="dnum">{spec.count}</span>
        </>
      );
    case 'demo-arrow':
      return (
        <>
          <div className="glyph">{spec.left}</div>
          <span className="op">→</span>
          <div className="glyph">{spec.right}</div>
        </>
      );
    case 'demo-word-arrow':
      return (
        <>
          <div className="pic">{spec.emoji}</div>
          <span className="op">→</span>
          <div className={`glyph${spec.letter.length > 2 ? ' pair' : ''}`}>{spec.letter}</div>
        </>
      );
    case 'demo-sum':
      return (
        <>
          <Pile emoji={spec.emoji} count={spec.a} />
          <span className="op">+</span>
          <Pile emoji={spec.emoji} count={spec.b} />
          <span className="op">=</span>
          <span className="dnum">{spec.a + spec.b}</span>
        </>
      );
    case 'demo-sub':
      return (
        <>
          <Pile emoji={spec.emoji} count={spec.total} goneFrom={spec.left} />
          <span className="op">→</span>
          <span className="dnum">{spec.left}</span>
        </>
      );
    case 'demo-multi':
      return (
        <>
          {Array.from({ length: spec.groups }, (_, g) => (
            <div key={g} className="group">
              <Pile emoji={spec.emoji} count={spec.perGroup} />
            </div>
          ))}
          <span className="op">=</span>
          <span className="dnum">{spec.groups * spec.perGroup}</span>
        </>
      );
    case 'demo-blobs':
      return (
        <>
          {spec.colors.map((c) => (
            <PaintBlob key={c} hex={c} size={60} />
          ))}
        </>
      );
    case 'demo-obj-color':
      return (
        <>
          <div className="pic">{spec.emoji}</div>
          <span className="op">→</span>
          <PaintBlob hex={spec.hex} size={60} />
        </>
      );
    case 'demo-surprise':
      return (
        <>
          <span className="dnum">5</span>
          <div className="glyph pair">A - a</div>
          <PaintBlob hex={COLOR_HEX.morado} size={56} />
          <span className="dnum">2+3</span>
        </>
      );
  }
}
