const STAR_PATH = 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z';

export function StarIcon({ on = true, size = 20 }: { on?: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={on ? 'on' : ''}
      aria-hidden="true"
    >
      <path
        d={STAR_PATH}
        fill={on ? '#ffc93c' : 'none'}
        stroke={on ? '#e0a400' : '#b8c4d8'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
