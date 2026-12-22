const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';

/** A plain flower, so the stories have a picture without loading an image. */
export function Flower({ color, background, petals }: { color: string; background: string; petals: number }) {
  return (
    <svg viewBox="0 0 100 80" aria-hidden="true" style={{ display: 'block', background }}>
      {Array.from({ length: petals }, (_, i) => (
        <path
          key={i}
          d={PETAL}
          fill={color}
          stroke={background}
          transform={`translate(12 2) scale(0.76) rotate(${(360 / petals) * i} 50 50)`}
        />
      ))}
    </svg>
  );
}

