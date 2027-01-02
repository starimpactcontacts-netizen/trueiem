const G = 9;
const L: [number, string][] = [
  [11, "M11 1.6H1.6V16.4H11M4.6 9H10.2"],
  [15.6, "M0.85 -2L7.8 14L14.75 -2"],
  [11, "M11 1.6H1.6V16.4H11M4.6 9H10.2"],
  [13.4, "M1.6 0V18M11.8 0V18M1.6 9H11.8"],
  [18, "M9 1.6A7.4 7.4 0 1 0 9 16.4A7.4 7.4 0 1 0 9 1.6Z"],
  [10, "M1.6 0V16.4H10"],
  [18, "M1.6 18V2.8L9 13.2L16.4 2.8V18"],
];
let x = 0;
const parts = L.map(([w, d]) => { const t = x; x += w + G; return { t, d }; });
const W = x - G;

export default function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${W} 18`} role="img" aria-label="Eveholm">
      <g fill="none" stroke="currentColor" strokeWidth="3.2">
        {parts.map((p, i) => <path key={i} transform={`translate(${p.t} 0)`} d={p.d} />)}
      </g>
    </svg>
  );
}
