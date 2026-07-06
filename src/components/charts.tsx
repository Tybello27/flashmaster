import { motion } from "framer-motion";

/* ---------- Line / Area chart ---------- */
export function LineChart({
  data,
  height = 150,
}: {
  data: { label: string; value: number }[];
  height?: number;
}) {
  const w = 320;
  const h = height;
  const pad = 14;
  const max = Math.max(1, ...data.map((d) => d.value));
  const stepX = data.length > 1 ? (w - pad * 2) / (data.length - 1) : 0;
  const points = data.map((d, i) => {
    const x = pad + i * stepX;
    const y = h - pad - (d.value / max) * (h - pad * 2);
    return [x, y] as const;
  });

  const line = points
    .map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : smooth(points, i)))
    .join(" ");
  const area = `${line} L ${points[points.length - 1][0]} ${h - pad} L ${points[0][0]} ${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <motion.path
        d={area}
        fill="url(#areaGrad)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="url(#lineGrad)"
        strokeWidth={3}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      />
      {points.map((p, i) => (
        <g key={i}>
          <text
            x={p[0]}
            y={h - 1}
            textAnchor="middle"
            className="fill-[var(--text-faint)]"
            style={{ fontSize: 9 }}
          >
            {data[i].label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function smooth(pts: readonly (readonly [number, number])[], i: number) {
  const p0 = pts[i - 1];
  const p1 = pts[i];
  const cx = (p0[0] + p1[0]) / 2;
  return `C ${cx} ${p0[1]} ${cx} ${p1[1]} ${p1[0]} ${p1[1]}`;
}

/* ---------- Donut chart ---------- */
export function DonutChart({
  data,
  size = 160,
}: {
  data: { label: string; value: number; color: string }[];
  size?: number;
}) {
  const total = Math.max(1, data.reduce((s, d) => s + d.value, 0));
  const stroke = 26;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        className="text-black/5 dark:text-white/5"
      />
      {data.map((d, i) => {
        const frac = d.value / total;
        const dash = frac * c;
        const seg = (
          <motion.circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={d.color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${Math.max(0, dash - 3)} ${c}`}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: -offset }}
            transition={{ duration: 0.9, delay: i * 0.1, ease: "easeOut" }}
          />
        );
        offset += dash;
        return seg;
      })}
    </svg>
  );
}
