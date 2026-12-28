import type { CSSProperties } from 'react';

export interface ConfettiPiece {
  id: number;
  left: number;
  color: string;
  delay: number;
  dx: number;
}

export function ConfettiLayer({ pieces }: { pieces: ConfettiPiece[] }) {
  return (
    <div id="confetti" aria-hidden="true">
      {pieces.map((p) => {
        const style = {
          left: `${p.left}%`,
          background: p.color,
          animationDelay: `${p.delay}s`,
          '--x': `${p.dx}px`
        } as CSSProperties;
        return <i key={p.id} style={style} />;
      })}
    </div>
  );
}
