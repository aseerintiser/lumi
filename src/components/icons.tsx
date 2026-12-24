const PATHS = {
  up: "m5 12 7-7 7 7M12 19V5",
  x: "M18 6 6 18M6 6l12 12",
  check: "M20 6 9 17l-5-5",
  find: "M21 5H3M10 12H3M10 19H3M20 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 19l-1.9-1.9",
  out: "M7 7h10v10M7 17 17 7",
  phone:
    "M13.8 16.6a1 1 0 0 0 1.2-.3l.4-.5A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.5.4a1 1 0 0 0-.3 1.2 14 14 0 0 0 6.4 6.4",
  mail: "m22 7-9 5.7a2 2 0 0 1-2 0L2 7M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  pin: "M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  dots: "M12 5h.01M12 12h.01M12 19h.01",
  ring: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  down: "m6 9 6 6 6-6",
  steps: "M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h7",
} as const;

export function Icon({ name, size = 20, weight = 2.3 }: { name: keyof typeof PATHS; size?: number; weight?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
