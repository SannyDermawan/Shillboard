/** Tiny SVG sparkline of returns; colour by sign of the last value. Values are clipped for readability. */
export function Sparkline({ values, width = 100, height = 28, className = "" }: { values: number[]; width?: number; height?: number; className?: string }) {
  if (values.length < 2) return <span className="label text-fg-3">–</span>;
  const clip = (v: number) => Math.max(-100, Math.min(300, v));
  // cumulative-style line: running median would be heavier; plot each call's 24h return.
  const vs = values.map(clip);
  const min = Math.min(0, ...vs);
  const max = Math.max(0, ...vs);
  const span = max - min || 1;
  const x = (i: number) => (i / (vs.length - 1)) * (width - 2) + 1;
  const y = (v: number) => height - 2 - ((v - min) / span) * (height - 4);
  const d = vs.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const sorted = [...values].sort((a, b) => a - b);
  const med = sorted[Math.floor(sorted.length / 2)];
  const color = med >= 0 ? "#22C55E" : "#EF4444";
  const zero = y(0);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <line x1={0} x2={width} y1={zero} y2={zero} stroke="#343434" strokeDasharray="2 3" />
      <path d={`${d}L${x(vs.length - 1)},${zero}L${x(0)},${zero}Z`} fill={color} opacity={0.1} className="animate-[fade-in_0.8s_ease-out_0.5s_both]" />
      <path d={d} pathLength={1} className="draw" fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
