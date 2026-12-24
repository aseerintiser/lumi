type Look = "you" | "up" | "down" | "away" | "friend";
type Props = { height?: number; on?: boolean; look?: Look; blink?: boolean };

const LOOKS: Record<Look, [number, number]> = { you: [0, 0], up: [1, -5], down: [3, 5], away: [5, -1], friend: [-5, 0] };

/** The small lantern beside a reply: a pile of snowballs with a light inside. Dark means: no official answer. */
export function SmallLantern({ height, on = true, look = "you" }: Props) {
  const [x, y] = LOOKS[look].map((part) => part * 1.1) as [number, number];
  const ball = { fill: on ? "#fff" : "#B9C5D8", stroke: on ? "#6C83AE" : "#5F6F8A", strokeWidth: 4 };
  const balls = [
    [0, -129, 13], [-22, -106, 15], [22, -106, 15], [-46, -58, 16], [46, -58, 16],
    [-60, -21, 20], [60, -21, 20], [-27, -15, 14], [27, -15, 14], [0, -68, 35],
  ];
  return (
    <svg className="lantern" height={height} viewBox="-77 -146 154 147" aria-hidden="true">
      <path d="M-56-6L-13-128H13L56-6Z" fill={on ? "#FFB02E" : "#4C5B78"} />
      {on && <path d="M-15-3V-12a15 15 0 0 1 30 0V-3Z" fill="#FFE9B8" />}
      {balls.map(([cx, cy, r]) => (
        <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} {...ball} />
      ))}
      <g className="eyes" fill="#111C33">
        <ellipse cx={-13 + x} cy={-69 + y} rx={6.8} ry={9} />
        <ellipse cx={13 + x} cy={-69 + y} rx={6.8} ry={9} />
      </g>
    </svg>
  );
}

/** The large lantern of the check view. Every ball has a shade, a warm rim on the side of the flame, and a top light. */
export function Lantern({ height, look = "you" }: Props) {
  const [x, y] = LOOKS[look];
  const balls = [
    [0, -129, 14.5], [-19, -105, 17], [19, -104, 17.5], [-46, -54, 20], [46, -55, 19.5],
    [-55, -20, 21], [55, -20, 20.5], [-31, -15, 16.5], [31, -15, 16.5],
  ] as [number, number, number][];
  const round = (value: number) => Number(value.toFixed(1));
  return (
    <svg className="lantern" height={height} viewBox="-78 -145 156 146" aria-hidden="true">
      <path d="M-54-8Q-54-66-22-120H22Q54-66 54-8Z" fill="#FFB13D" />
      <path d="M-19 0V-22a19 19 0 0 1 38 0V0Z" fill="#FFDC94" />
      {balls.map(([cx, cy, r]) => {
        const far = Math.hypot(cx, cy + 30) || 1;
        const u = cx / far;
        const v = (cy + 30) / far;
        return (
          <g key={`${cx} ${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill="#C3D0E6" />
            <circle cx={round(cx - u * r * 0.05)} cy={round(cy - v * r * 0.05)} r={round(r * 0.95)} fill="#FFCB80" />
            <circle cx={round(cx + u * r * 0.09)} cy={round(cy + v * r * 0.09 - r * 0.03)} r={round(r * 0.88)} fill="#EDF2FA" />
            <circle cx={round(cx + u * r * 0.1 - r * 0.16)} cy={round(cy - r * 0.24)} r={round(r * 0.62)} fill="#fff" />
          </g>
        );
      })}
      <circle cx={0} cy={-68} r={36} fill="#C3D0E6" />
      <circle cx={-0.5} cy={-70} r={33.5} fill="#EDF2FA" />
      <circle cx={-4} cy={-75} r={26} fill="#fff" />
      <path d="M0-26c7 9 9 13 9 17a9 9 0 0 1-18 0c0-4 2-8 9-17Z" fill="#FF8A1E" />
      <path d="M0-16c4 5 5 8 5 10a5 5 0 0 1-10 0c0-2 1-5 5-10Z" fill="#FFF4D6" />
      <g className="eyes">
        <g fill="#111C33">
          <ellipse cx={-11.5 + x} cy={-68 + y} rx={5.4} ry={7.2} />
          <ellipse cx={11.5 + x} cy={-68 + y} rx={5.4} ry={7.2} />
        </g>
        <g fill="#fff">
          <circle cx={-9.7 + x} cy={-70.8 + y} r={1.9} />
          <circle cx={13.3 + x} cy={-70.8 + y} r={1.9} />
        </g>
      </g>
    </svg>
  );
}
