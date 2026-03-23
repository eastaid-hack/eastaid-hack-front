const LABELS = ["임팩트", "재미", "완성도"];

export function RadarChart({
  impact,
  fun,
  completeness,
  size = 200,
}: {
  impact: number;
  fun: number;
  completeness: number;
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2 - 24;
  const values = [impact, fun, completeness];

  const toPoint = (angleDeg: number, value: number) => {
    const r = (value / 5) * maxR;
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy - r * Math.sin(rad),
    };
  };

  const angles = [0, 120, 240];
  const points = angles
    .map((a, i) => toPoint(a, values[i]))
    .map((p) => `${p.x},${p.y}`)
    .join(" ");

  return (
    <svg width={size} height={size} className="mx-auto">
      <defs>
        <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgb(34 211 238 / 0.4)" />
          <stop offset="100%" stopColor="rgb(34 211 238 / 0.1)" />
        </linearGradient>
      </defs>
      {[1, 2, 3, 4, 5].map((level) => (
        <polygon
          key={level}
          points={angles
            .map((a) => toPoint(a, level))
            .map((p) => `${p.x},${p.y}`)
            .join(" ")}
          fill="none"
          stroke="rgb(255 255 255 / 0.1)"
          strokeWidth="1"
        />
      ))}
      {angles.map((angle, i) => {
        const end = toPoint(angle, 5);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={end.x}
            y2={end.y}
            stroke="rgb(255 255 255 / 0.2)"
            strokeWidth="1"
          />
        );
      })}
      {values.some((v) => v > 0) && (
        <polygon
          points={points}
          fill="url(#radarFill)"
          stroke="rgb(34 211 238)"
          strokeWidth="2"
        />
      )}
      {angles.map((angle, i) => {
        const pos = toPoint(angle, 5.9);
        return (
          <text
            key={i}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            className="fill-zinc-400 text-xs"
          >
            {LABELS[i]}
          </text>
        );
      })}
    </svg>
  );
}
