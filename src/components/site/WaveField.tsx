// Decorative hero backdrop kept deliberately light for fast rendering.
const WIDTH = 1600;
const LINES = 12;

function linePath(i: number): string {
  const baseY = 38 + i * 37;
  const amp = 5 + i * 0.65;
  let d = "";
  for (let x = -80; x <= WIDTH + 80; x += 56) {
    const y = baseY + Math.sin(x / 230 + i * 0.42) * amp + Math.sin(x / 105 + i) * (amp / 5);
    d += `${x === -80 ? "M" : "L"}${x} ${y.toFixed(1)} `;
  }
  return d.trim();
}

function stars(count: number) {
  let seed = 7;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: (next() * 100).toFixed(2),
    top: (next() * 100).toFixed(2),
    size: next() > 0.8 ? 3 : 2,
    delay: (next() * 5).toFixed(2),
  }));
}

const PATHS = Array.from({ length: LINES }, (_, i) => linePath(i));
const STARS = stars(24);

export function WaveField() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {STARS.map((s) => (
        <span
          key={s.id}
          className="star absolute rounded-full bg-foreground/60"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
      <svg viewBox={`0 0 ${WIDTH} 520`} preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[55%] w-full">
        {PATHS.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            strokeWidth="1"
            className="wave-line stroke-brand"
            style={{ opacity: 0.08 + i * 0.012, animationDelay: `${-i * 0.5}s` }}
          />
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-background to-transparent" />
    </div>
  );
}
