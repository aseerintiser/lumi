import { Lantern } from "@/components/lantern";
import "./scene.css";

const STARS = [
  [24, 30, 1.6], [70, 12, 2], [118, 44, 1.4], [166, 20, 1.8], [214, 52, 1.5], [252, 16, 2.1],
  [300, 34, 1.5], [352, 12, 1.9], [374, 58, 1.4], [42, 66, 1.8], [140, 74, 1.3], [284, 70, 1.7],
];
const TREES = [[-190, 136, 0.8], [-236, 138, 0.55], [258, 143, 0.58], [374, 137, 0.48], [560, 132, 0.85], [604, 134, 0.6]];
const PATH = "M196 178Q244 172 262 163T314 148";

/**
 * The opening scene. It plays once, in two seconds: Lumi lights up, the light shows the way, and the home lights up.
 * Nobody has to wait for it, because the question box works from the first moment. Nothing moves after that.
 */
export function Scene() {
  return (
    <div className="scene">
      <svg viewBox="-905 0 2200 200" aria-hidden="true">
        <defs>
          <radialGradient id="glow">
            <stop offset="0" stopColor="#FFC46B" stopOpacity=".9" />
            <stop offset=".45" stopColor="#FFB648" stopOpacity=".32" />
            <stop offset="1" stopColor="#FFB648" stopOpacity="0" />
          </radialGradient>
          <mask id="way" maskUnits="userSpaceOnUse" x="180" y="130" width="160" height="60">
            {/* A little longer than the path, so the last dot stays whole. */}
            <path className="way" d={`${PATH}L326 146`} pathLength={1} stroke="#fff" strokeWidth="16" fill="none" />
          </mask>
        </defs>
        <g fill="#fff" opacity=".55">
          {[-900, -450, 0, 450, 900].map((from) => STARS.map(([x, y, r]) => <circle key={`${from} ${x}`} cx={from + x!} cy={y! + 10} r={r} />))}
        </g>
        <path d="M-900 150Q-200 118 0 146Q90 124 200 142T390 128Q800 120 1300 150V212H-900Z" fill="#1E2D50" />
        {TREES.map(([x, y, size]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
            <path d="M0-92L24-46H12L32 0H-32L-12-46H-24Z" fill="#0E1931" />
            <path d="M0-92L13-67Q0-60-13-67Z" fill="#C9D7EE" />
          </g>
        ))}
        <g transform="translate(288 140) scale(.8)">
          <rect x="52" y="-104" width="12" height="28" fill="#0B1429" />
          <path d="M0 0V-62L40-92 80-62V0Z" fill="#0B1429" />
          <path d="M-9-56L40-95 89-56 84-50 40-83-4-50Z" fill="#E6EEFA" />
          <rect x="50" y="-109" width="16" height="7" rx="3" fill="#E6EEFA" />
          <g fill="#2A3B60">
            <rect x="13" y="-50" width="18" height="18" rx="2" />
            <rect x="49" y="-50" width="18" height="18" rx="2" />
            <path d="M31 0V-20a9 9 0 0 1 18 0V0Z" />
          </g>
          <g className="home" fill="#FFC65C">
            <path d="M31 0V-20a9 9 0 0 1 18 0V0Z" />
            <rect x="13" y="-50" width="18" height="18" rx="2" />
            <rect x="49" y="-50" width="18" height="18" rx="2" />
          </g>
        </g>
        <path d="M-900 176Q-300 190 0 172Q120 148 230 160T390 154Q800 160 1300 176V212H-900Z" fill="#2A3B60" />
        <path d={PATH} mask="url(#way)" stroke="#6C88C6" strokeWidth="6" strokeDasharray=".1 12" strokeLinecap="round" fill="none" />
        <ellipse className="glow" cx="146" cy="180" rx="150" ry="28" fill="url(#glow)" />
        <g transform="translate(26 185) scale(0.6)">
          <path d="M-9-58v-34h18v34" stroke="#B9C6DE" strokeWidth="6" fill="none" strokeLinejoin="round" />
          <rect x="-24" y="-60" width="48" height="56" rx="9" fill="#E8EEF9" />
          <path d="M-11-50v36M11-50v36" stroke="#B9C6DE" strokeWidth="5" strokeLinecap="round" />
          <circle cx="-14" cy="-2" r="5" fill="#0B1429" />
          <circle cx="14" cy="-2" r="5" fill="#0B1429" />
          </g>
        <g transform="translate(66 185) scale(0.66)">
          <path d="M-15-4v-26M15-4v-26" stroke="#0B1429" strokeWidth="15" strokeLinecap="round" />
          <path d="M-37-30Q-38-96-22-108Q0-120 22-108Q38-96 37-30Q0-20-37-30Z" fill="#7EA6F2" />
          <path d="M-37-30Q0-20 37-30L37-42Q0-31-37-42Z" fill="#5C84D6" />
          <path d="M-31-88Q-46-70-42-48M31-88Q46-70 42-48" stroke="#5C84D6" strokeWidth="15" strokeLinecap="round" fill="none" />
          <rect x="-23" y="-96" width="46" height="50" rx="13" fill="#33508F" />
          <rect x="-14" y="-72" width="28" height="17" rx="6" fill="#4668B3" />
          <path d="M-25-107Q0-94 25-107L25-119Q0-108-25-119Z" fill="#FFC65C" />
          <path d="M12-106q10 14 6 30" stroke="#FFC65C" strokeWidth="10" strokeLinecap="round" fill="none" />
          <circle cx="0" cy="-136" r="27" fill="#2C2433" />
          <path d="M-29-134Q-31-170 0-170Q31-170 29-134Q0-126-29-134Z" fill="#F4F7FC" />
          <path d="M-31-134Q0-122 31-134L31-145Q0-134-31-145Z" fill="#CFDCF2" />
          <circle cx="0" cy="-174" r="9.5" fill="#CFDCF2" />
          </g>
      </svg>
      <div className="lumi"><Lantern look="friend" /></div>
    </div>
  );
}
