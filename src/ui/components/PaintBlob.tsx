const BLOB_PATH =
  'M50 5c11 0 15 9 23 11s18 5 19 15-7 13-5 21 7 17-1 24-17 3-25 8-12 12-22 10-11-10-19-12-19-1-21-11 6-14 4-22-9-16-1-24 14-5 22-9 14-11 25-11z';

export function PaintBlob({
  hex,
  size,
  pop = false
}: {
  hex: string;
  size: number;
  pop?: boolean;
}) {
  const isLight = hex.toLowerCase() === '#ffffff' || hex.toLowerCase() === '#fff59d';
  return (
    <svg
      className={`blob${pop ? ' pop' : ''}`}
      width={size}
      height={size}
      viewBox="-8 -8 116 116"
      aria-hidden="true"
    >
      <path
        d={BLOB_PATH}
        fill={hex}
        stroke={isLight ? '#4b5563' : 'rgba(0,0,0,.24)'}
        strokeWidth={isLight ? '3.5' : '2.5'}
      />
      <ellipse
        cx="36"
        cy="30"
        rx="13"
        ry="7"
        fill="#fff"
        opacity=".4"
        transform="rotate(-25 36 30)"
      />
    </svg>
  );
}

export function QuestionBlob({ size }: { size: number }) {
  return (
    <svg className="blob" width={size} height={size} viewBox="-8 -8 116 116" aria-hidden="true">
      <path
        d={BLOB_PATH}
        fill="none"
        stroke="currentColor"
        strokeOpacity=".35"
        strokeWidth="3"
        strokeDasharray="7 6"
      />
      <text
        x="50"
        y="64"
        textAnchor="middle"
        fontSize="44"
        fontWeight="700"
        fill="currentColor"
        opacity=".55"
        fontFamily="Fredoka,sans-serif"
      >
        ?
      </text>
    </svg>
  );
}
