const G = 9;
const L: [number, string][] = [
  [11, "M11 1.1H1.1V16.9H11M4.2 9H10"],
  [15, "M0.4 0L7.5 15.8L14.6 0"],
  [11, "M11 1.1H1.1V16.9H11M4.2 9H10"],
  [13, "M1.1 0V18M11.9 0V18M1.1 9H11.9"],
  [18, "M9 1.1A7.9 7.9 0 1 0 9 16.9A7.9 7.9 0 1 0 9 1.1Z"],
  [10, "M1.1 0V16.9H10"],
  [17, "M1.1 18V2.4L8.5 13L15.9 2.4V18"],
];
let x = 0;
const parts = L.map(([w, d]) => { const t = x; x += w + G; return { t, d }; });
const W = x - G;

export default function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`-0.5 -0.5 ${W + 1} 19`} role="img" aria-label="Eveholm">
      <g fill="none" stroke="currentColor" strokeWidth="2.2">
        {parts.map((p, i) => <path key={i} transform={`translate(${p.t} 0)`} d={p.d} />)}
      </g>
    </svg>
  );
}
