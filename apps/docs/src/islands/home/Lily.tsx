const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';

/** A flat flower for the cards. Colors are palette steps such as `primary-400`. */
export function Lily({
  petals = 6,
  color,
  ground,
}: {
  petals?: number;
  color: string;
  ground: string;
}) {
  return (
    <svg
      className="home-lily"
      viewBox="0 0 100 80"
      aria-hidden="true"
      style={{ background: `var(--lily-color-${ground})` }}
    >
      {Array.from({ length: petals }, (_, i) => (
        <path
          key={i}
          d={PETAL}
          fill={`var(--lily-color-${color})`}
          stroke={`var(--lily-color-${ground})`}
          transform={`translate(8 -2) scale(0.84) rotate(${(360 / petals) * i} 50 50)`}
        />
      ))}
    </svg>
  );
}
