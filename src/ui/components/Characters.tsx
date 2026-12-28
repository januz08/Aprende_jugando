import { useEffect, useState } from 'react';
import type { AccessoryId } from '../../core/types';
import { CHARACTER_SPRITES, ZELDA_ASSETS } from '../assets';

export function CharacterPortrait({
  who,
  size = 76,
  className = ''
}: {
  who: 'mapi' | 'tito';
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = who === 'mapi' ? ZELDA_ASSETS.mapiCrest : ZELDA_ASSETS.titoCrest;
  const label = who === 'mapi' ? 'Mapi el mapache' : 'Tito la zarigüeya';

  return (
    <span
      className={`crest-portrait crest-${who}${className ? ` ${className}` : ''}`}
      style={{ width: size, height: size }}
    >
      {!failed ? (
        <img
          src={src}
          alt={label}
          referrerPolicy="no-referrer"
          loading="eager"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="crest-fallback" aria-label={label}>
          {who === 'mapi' ? '🦝' : '🐭'}
        </span>
      )}
    </span>
  );
}

function SpriteAccessoryOverlay({
  accessory = 'none',
  who
}: {
  accessory?: AccessoryId;
  who: 'mapi' | 'tito';
}) {
  if (accessory === 'none') return null;
  const cx = who === 'mapi' ? 105 : 102;
  const hatY = who === 'mapi' ? -6 : -8;
  const eyeY = who === 'mapi' ? 68 : 66;
  const neckY = who === 'mapi' ? 112 : 106;

  return (
    <svg
      className="sprite-acc"
      viewBox="0 -26 200 260"
      aria-hidden="true"
    >
      {accessory === 'cap' && (
        <g transform={`translate(${cx - 100}, ${hatY})`}>
          <path d="M52 38 Q100 -2 148 38 Z" fill="#2d7cf6" stroke="#241c15" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M44 38 Q100 24 162 42 Q134 50 44 38 Z" fill="#1b5cc4" stroke="#241c15" strokeWidth="3.2" strokeLinejoin="round" />
          <circle cx="100" cy="22" r="8" fill="#ffc93c" stroke="#241c15" strokeWidth="2.5" />
        </g>
      )}
      {accessory === 'crown' && (
        <g transform={`translate(${cx - 100}, ${hatY - 4})`}>
          <path
            d="M64 42 L70 10 L87 26 L100 4 L113 26 L130 10 L136 42 Z"
            fill="#ffd046"
            stroke="#241c15"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="30" r="5" fill="#e63946" stroke="#241c15" strokeWidth="1.8" />
          <circle cx="80" cy="33" r="3.6" fill="#2e9eff" stroke="#241c15" strokeWidth="1.5" />
          <circle cx="120" cy="33" r="3.6" fill="#27b36a" stroke="#241c15" strokeWidth="1.5" />
        </g>
      )}
      {accessory === 'wizard' && (
        <g transform={`translate(${cx - 100}, ${hatY - 12})`}>
          <ellipse cx="100" cy="48" rx="52" ry="10" fill="#4f2cb0" stroke="#241c15" strokeWidth="3" />
          <path d="M64 46 L102 -6 L136 46 Z" fill="#6f42e5" stroke="#241c15" strokeWidth="3" strokeLinejoin="round" />
          <path d="M74 39 H126" stroke="#ffd046" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="98" cy="22" r="5" fill="#ffd046" stroke="#241c15" strokeWidth="1.5" />
        </g>
      )}
      {accessory === 'pirate' && (
        <g transform={`translate(${cx - 100}, ${hatY - 4})`}>
          <path d="M44 46 Q100 -2 156 46 Q128 52 100 46 Q72 52 44 46 Z" fill="#262b38" stroke="#14161d" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M50 44 Q100 32 150 44" stroke="#ffd046" strokeWidth="4" fill="none" />
          <circle cx="100" cy="26" r="6" fill="#fff" />
          <path d="M92 34 L108 18 M92 18 L108 34" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      {accessory === 'beret' && (
        <g transform={`translate(${cx - 100}, ${hatY})`}>
          <ellipse cx="96" cy="34" rx="46" ry="17" fill="#8f63f5" stroke="#241c15" strokeWidth="3.2" transform="rotate(-10 96 34)" />
          <path d="M92 16 L98 6" stroke="#241c15" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="60" y="40" width="72" height="8" rx="4" fill="#5e36c4" stroke="#241c15" strokeWidth="2.6" transform="rotate(-8 96 44)" />
        </g>
      )}
      {accessory === 'chef' && (
        <g transform={`translate(${cx - 100}, ${hatY - 8})`}>
          <circle cx="75" cy="22" r="18" fill="#fffdf6" stroke="#241c15" strokeWidth="2.8" />
          <circle cx="100" cy="14" r="21" fill="#fffdf6" stroke="#241c15" strokeWidth="2.8" />
          <circle cx="125" cy="22" r="18" fill="#fffdf6" stroke="#241c15" strokeWidth="2.8" />
          <rect x="64" y="26" width="72" height="20" fill="#fffdf6" />
          <rect x="62" y="40" width="76" height="9" rx="4.5" fill="#eef4fb" stroke="#241c15" strokeWidth="2.8" />
        </g>
      )}
      {accessory === 'flower' && (
        <g transform={`translate(${cx - 100}, ${hatY + 6})`}>
          <path d="M56 38 Q100 24 144 38" stroke="#2cb35d" strokeWidth="6" fill="none" strokeLinecap="round" />
          {[
            { x: 66, y: 34, c: '#ff6fae' },
            { x: 83, y: 29, c: '#ffd046' },
            { x: 100, y: 27, c: '#38b6ff' },
            { x: 117, y: 29, c: '#9b72ff' },
            { x: 134, y: 34, c: '#ff9214' }
          ].map((f, i) => (
            <g key={i} transform={`translate(${f.x}, ${f.y})`}>
              <circle cx="0" cy="-5" r="4.8" fill={f.c} stroke="#241c15" strokeWidth="1.5" />
              <circle cx="5" cy="-1" r="4.8" fill={f.c} stroke="#241c15" strokeWidth="1.5" />
              <circle cx="3" cy="5" r="4.8" fill={f.c} stroke="#241c15" strokeWidth="1.5" />
              <circle cx="-3" cy="5" r="4.8" fill={f.c} stroke="#241c15" strokeWidth="1.5" />
              <circle cx="-5" cy="-1" r="4.8" fill={f.c} stroke="#241c15" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="3.6" fill="#fff4b8" stroke="#241c15" strokeWidth="1.2" />
            </g>
          ))}
        </g>
      )}
      {accessory === 'dino' && (
        <g transform={`translate(${cx - 100}, ${hatY - 2})`}>
          <path d="M74 36 L82 10 L92 32 Z" fill="#ffd046" stroke="#241c15" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M90 32 L100 2 L110 32 Z" fill="#ffd046" stroke="#241c15" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M108 32 L118 10 L126 36 Z" fill="#ffd046" stroke="#241c15" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M52 42 Q100 18 148 42 Q126 36 100 36 Q74 36 52 42 Z" fill="#27b060" stroke="#241c15" strokeWidth="3" strokeLinejoin="round" />
        </g>
      )}
      {accessory === 'bow' && (
        <g transform={`translate(${cx}, ${neckY})`}>
          <path d="M0 0 L-22 -12 L-22 12 Z" fill="#ff5978" stroke="#241c15" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M0 0 L22 -12 L22 12 Z" fill="#e03a5a" stroke="#241c15" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="6.2" fill="#ffd046" stroke="#241c15" strokeWidth="2.4" />
        </g>
      )}
      {accessory === 'glasses' && (
        <g transform={`translate(${cx - 100}, ${eyeY - 12})`}>
          <rect x="64" y="0" width="32" height="20" rx="7" fill="rgba(27,38,59,0.82)" stroke="#e8b225" strokeWidth="3.2" />
          <rect x="104" y="0" width="32" height="20" rx="7" fill="rgba(27,38,59,0.82)" stroke="#e8b225" strokeWidth="3.2" />
          <path d="M96 9 H104" stroke="#e8b225" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {accessory === 'headphones' && (
        <g transform={`translate(${cx - 100}, ${eyeY - 8})`}>
          <path d="M46 8 A54 58 0 0 1 154 8" stroke="#241c15" strokeWidth="12" fill="none" strokeLinecap="round" />
          <path d="M46 8 A54 58 0 0 1 154 8" stroke="#2d74e0" strokeWidth="7" fill="none" strokeLinecap="round" />
          <rect x="37" y="-2" width="16" height="28" rx="8" fill="#ff6fae" stroke="#241c15" strokeWidth="2.8" />
          <rect x="147" y="-2" width="16" height="28" rx="8" fill="#ff6fae" stroke="#241c15" strokeWidth="2.8" />
        </g>
      )}
      {accessory === 'astronaut' && (
        <g transform={`translate(${cx - 100}, ${eyeY - 6})`}>
          <circle cx="100" cy="4" r="64" fill="rgba(165, 232, 255, 0.22)" stroke="#2a4f6d" strokeWidth="4" />
          <circle cx="100" cy="4" r="60" fill="none" stroke="#9be4ff" strokeWidth="2.8" />
          <path d="M56 -28 A50 50 0 0 1 90 -46" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" fill="none" opacity="0.8" />
        </g>
      )}
      {accessory === 'hero' && (
        <g transform={`translate(${cx - 100}, 0)`}>
          <ellipse cx="100" cy={neckY + 14} rx="14" ry="10" fill="#ffd046" stroke="#241c15" strokeWidth="2.8" />
          <path d={`M96 ${neckY + 14} L100 ${neckY + 8} L104 ${neckY + 14} L100 ${neckY + 20} Z`} fill="#d93848" />
          <g transform={`translate(0, ${eyeY - 10})`}>
            <path d="M62 2 Q82 -6 100 4 Q118 -6 138 2 L134 19 Q116 22 100 13 Q84 22 66 19 Z" fill="#d93848" stroke="#241c15" strokeWidth="2.8" opacity="0.92" />
            <circle cx="80" cy="10" r="6" fill="#fff" stroke="#241c15" strokeWidth="1.5" />
            <circle cx="80" cy="10.5" r="3" fill="#111" />
            <circle cx="120" cy="10" r="6" fill="#fff" stroke="#241c15" strokeWidth="1.5" />
            <circle cx="120" cy="10.5" r="3" fill="#111" />
          </g>
        </g>
      )}
    </svg>
  );
}

export function CharacterSprite({
  who,
  accessory = 'none',
  talking = false,
  className = ''
}: {
  who: 'mapi' | 'tito';
  accessory?: AccessoryId;
  talking?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [talkFrame, setTalkFrame] = useState(false);
  const label = who === 'mapi' ? 'Mapi el mapache explorador' : 'Tito la zarigüeya explorador';
  const sprites = CHARACTER_SPRITES[who];

  useEffect(() => {
    if (!talking) {
      setTalkFrame(false);
      return;
    }
    setTalkFrame(true);
    const id = window.setInterval(() => {
      setTalkFrame((f) => !f);
    }, 360);
    return () => window.clearInterval(id);
  }, [talking]);

  if (failed) {
    return who === 'mapi' ? <MapiSvg accessory={accessory} /> : <TitoSvg accessory={accessory} />;
  }

  return (
    <div className={`char-sprite char-${who}${talking ? ' is-talk' : ''}${className ? ` ${className}` : ''}`}>
      <img
        src={sprites.idle}
        alt={label}
        className={`sprite-img${talkFrame ? ' is-hidden' : ''}`}
        draggable={false}
        onError={() => setFailed(true)}
      />
      <img
        src={sprites.talk}
        alt=""
        aria-hidden="true"
        className={`sprite-img sprite-talk${talkFrame ? '' : ' is-hidden'}`}
        draggable={false}
        onError={() => setFailed(true)}
      />
      <SpriteAccessoryOverlay accessory={accessory} who={who} />
    </div>
  );
}

function CharacterAccessory({
  accessory = 'none',
  target
}: {
  accessory?: AccessoryId;
  target: 'mapi' | 'tito';
}) {
  if (accessory === 'none') return null;
  const eyeY = target === 'mapi' ? 95 : 99;
  const headTopOffset = target === 'mapi' ? -2 : 4;
  const bowY = target === 'mapi' ? 156 : 164;

  switch (accessory) {
    case 'cap':
      return (
        <g transform={`translate(0, ${headTopOffset})`}>
          <path d="M50 56 Q100 14 150 56 Z" fill="#2d7cf6" stroke="#241c15" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M44 56 Q100 42 164 60 Q138 68 44 56 Z" fill="#1b5cc4" stroke="#241c15" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="100" cy="40" r="8" fill="#ffc93c" stroke="#241c15" strokeWidth="2.5" />
        </g>
      );
    case 'glasses':
      return (
        <g>
          <rect x="55" y={eyeY - 14} width="40" height="25" rx="9" fill="#1b263b" stroke="#e8b225" strokeWidth="3.5" />
          <rect x="105" y={eyeY - 14} width="40" height="25" rx="9" fill="#1b263b" stroke="#e8b225" strokeWidth="3.5" />
          <path d={`M95 ${eyeY - 4} H105`} stroke="#e8b225" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );
    case 'crown':
      return (
        <g transform={`translate(0, ${headTopOffset})`}>
          <path d="M62 54 L68 20 L87 38 L100 14 L113 38 L132 20 L138 54 Z" fill="#ffd046" stroke="#241c15" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="100" cy="41" r="5" fill="#e63946" stroke="#241c15" strokeWidth="1.8" />
        </g>
      );
    case 'bow':
      return (
        <g transform={`translate(100, ${bowY})`}>
          <path d="M0 0 L-23 -13 L-23 13 Z" fill="#ff5978" stroke="#241c15" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M0 0 L23 -13 L23 13 Z" fill="#e03a5a" stroke="#241c15" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="6.5" fill="#ffd046" stroke="#241c15" strokeWidth="2.5" />
        </g>
      );
    case 'beret':
      return (
        <g transform={`translate(0, ${headTopOffset})`}>
          <ellipse cx="96" cy="44" rx="46" ry="19" fill="#8f63f5" stroke="#241c15" strokeWidth="3" transform="rotate(-10 96 44)" />
          <rect x="58" y="50" width="76" height="9" rx="4.5" fill="#5e36c4" stroke="#241c15" strokeWidth="2.8" transform="rotate(-8 96 54)" />
        </g>
      );
    case 'astronaut':
      return (
        <circle cx="100" cy="96" r="69" fill="rgba(165, 232, 255, 0.24)" stroke="#2a4f6d" strokeWidth="4.5" />
      );
    case 'wizard':
      return (
        <g transform={`translate(0, ${headTopOffset})`}>
          <ellipse cx="100" cy="54" rx="54" ry="11" fill="#4f2cb0" stroke="#241c15" strokeWidth="3" />
          <path d="M62 52 L102 2 L138 52 Z" fill="#6f42e5" stroke="#241c15" strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    case 'pirate':
      return (
        <g transform={`translate(0, ${headTopOffset})`}>
          <path d="M42 58 Q100 8 158 58 Q130 63 100 58 Q70 63 42 58 Z" fill="#262b38" stroke="#14161d" strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    case 'hero':
      return (
        <g>
          <path
            d={`M46 ${eyeY - 12} Q76 ${eyeY - 21} 100 ${eyeY - 8} Q124 ${eyeY - 21} 154 ${eyeY - 12} L149 ${eyeY + 13} Q124 ${eyeY + 17} 100 ${eyeY + 5} Q76 ${eyeY + 17} 51 ${eyeY + 13} Z`}
            fill="#d93848"
            stroke="#241c15"
            strokeWidth="3"
          />
          <ellipse cx="100" cy={bowY + 4} rx="15" ry="10.5" fill="#ffd046" stroke="#241c15" strokeWidth="2.8" />
        </g>
      );
    case 'chef':
      return (
        <g transform={`translate(0, ${headTopOffset})`}>
          <circle cx="74" cy="30" r="19" fill="#fffdf6" stroke="#241c15" strokeWidth="2.8" />
          <circle cx="100" cy="21" r="22" fill="#fffdf6" stroke="#241c15" strokeWidth="2.8" />
          <circle cx="126" cy="30" r="19" fill="#fffdf6" stroke="#241c15" strokeWidth="2.8" />
          <rect x="60" y="48" width="80" height="10" rx="5" fill="#eef4fb" stroke="#241c15" strokeWidth="2.8" />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d={`M40 ${eyeY - 2} A60 62 0 0 1 160 ${eyeY - 2}`} stroke="#2d74e0" strokeWidth="8.5" fill="none" strokeLinecap="round" />
          <rect x="29" y={eyeY - 14} width="18" height="33" rx="9" fill="#ff6fae" stroke="#241c15" strokeWidth="3" />
          <rect x="153" y={eyeY - 14} width="18" height="33" rx="9" fill="#ff6fae" stroke="#241c15" strokeWidth="3" />
        </g>
      );
    case 'flower':
      return (
        <g transform={`translate(0, ${headTopOffset})`}>
          <path d="M54 58 Q100 43 146 58" stroke="#2cb35d" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="100" cy="47" r="7" fill="#ffd046" stroke="#241c15" strokeWidth="1.6" />
        </g>
      );
    case 'dino':
      return (
        <g transform={`translate(0, ${headTopOffset})`}>
          <path d="M90 44 L100 12 L110 44 Z" fill="#ffd046" stroke="#241c15" strokeWidth="2.8" />
          <path d="M50 56 Q100 28 150 56 Z" fill="#27b060" stroke="#241c15" strokeWidth="3" />
        </g>
      );
  }
}

export function MapiSvg({ accessory = 'none' }: { accessory?: AccessoryId }) {
  return (
    <svg viewBox="0 -10 200 262" role="img" aria-label="Mapi el mapache explorador">
      <ellipse cx="100" cy="241" rx="46" ry="7" fill="#132613" opacity="0.28" />
      <path d="M56 154 Q100 140 144 154 L152 222 Q100 236 48 222 Z" fill="#2c7f43" stroke="#241c15" strokeWidth="3.5" />
      <ellipse cx="100" cy="98" rx="61" ry="51" fill="#8f97a1" stroke="#241c15" strokeWidth="3.6" />
      <path d="M42 98 Q58 76 84 85 Q100 91 116 85 Q142 76 158 98 Q142 115 118 106 Q100 100 82 106 Q58 115 42 98 Z" fill="#292e3a" />
      <ellipse cx="100" cy="123" rx="35" ry="25" fill="#f7f4ec" stroke="#241c15" strokeWidth="2.4" />
      <circle cx="78" cy="95" r="8" fill="#fff" />
      <circle cx="79" cy="96" r="4.5" fill="#17110d" />
      <circle cx="122" cy="95" r="8" fill="#fff" />
      <circle cx="121" cy="96" r="4.5" fill="#17110d" />
      <ellipse cx="100" cy="112" rx="10" ry="7" fill="#231c18" />
      <path d="M86 125 Q100 135 114 125" stroke="#241c15" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      <CharacterAccessory accessory={accessory} target="mapi" />
    </svg>
  );
}

export function TitoSvg({ accessory = 'none' }: { accessory?: AccessoryId }) {
  return (
    <svg viewBox="0 -10 200 262" role="img" aria-label="Tito la zarigüeya explorador">
      <ellipse cx="100" cy="241" rx="44" ry="6.5" fill="#132613" opacity="0.26" />
      <ellipse cx="100" cy="197" rx="48" ry="43" fill="#cc9244" stroke="#241c15" strokeWidth="3.5" />
      <path d="M52 146 Q100 176 148 146 Q150 164 138 171 Q100 186 62 171 Q50 164 52 146 Z" fill="#2858c2" stroke="#241c15" strokeWidth="3.3" />
      <circle cx="56" cy="63" r="22" fill="#2e2d34" stroke="#241c15" strokeWidth="3.5" />
      <circle cx="144" cy="63" r="22" fill="#25242a" stroke="#241c15" strokeWidth="3.5" />
      <ellipse cx="100" cy="100" rx="53" ry="46" fill="#e8e5dc" stroke="#241c15" strokeWidth="3.6" />
      <circle cx="79" cy="99" r="8" fill="#231c18" />
      <circle cx="121" cy="99" r="8" fill="#231c18" />
      <ellipse cx="100" cy="139" rx="9.5" ry="7.2" fill="#ed8a9f" stroke="#241c15" strokeWidth="2.2" />
      <path d="M88 148 Q100 157 112 148" stroke="#241c15" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <CharacterAccessory accessory={accessory} target="tito" />
    </svg>
  );
}
