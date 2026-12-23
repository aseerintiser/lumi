/** The word "lumi", drawn with one round pen. The dot on the i is a small light. */
export function Logo({ height = 27 }: { height?: number }) {
  return (
    <svg height={height} viewBox="0 -190 522 190" role="img" aria-label="Lumi">
      <g fill="none" stroke="currentColor" strokeWidth={38} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20,-170V-47Q20,-20 46,-20" />
        <path d="M106,-108V-62a42,42 0 0 0 84,0V-108M190,-62V-20" />
        <path d="M262,-20V-108M262,-66a41,41 0 0 1 82,0V-20M344,-66a41,41 0 0 1 82,0V-20" />
        <path d="M500,-20V-108" />
      </g>
      <circle cx={500} cy={-163} r={21.5} fill="var(--dot)" />
    </svg>
  );
}
