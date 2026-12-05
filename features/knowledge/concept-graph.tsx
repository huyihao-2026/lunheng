const NODES = [
  { label: "实质正义", x: 62, y: 72, tone: "accent" },
  { label: "无知之幕", x: 276, y: 70, tone: "sage" },
  { label: "程序性权利", x: 72, y: 190, tone: "accent" },
  { label: "功利主义", x: 270, y: 188, tone: "accent" },
  { label: "社会契约", x: 170, y: 34, tone: "sage" },
] as const;

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [4, 0],
  [4, 1],
];

export function ConceptGraph() {
  const cx = 170;
  const cy = 126;
  const ink = "rgb(var(--ink-rgb) / 0.12)";
  const surface = "rgb(var(--surface-rgb))";
  return (
    <div className="relative mt-2">
      <svg viewBox="0 0 340 236" className="w-full" role="img" aria-label="以程序正义为中心的概念图谱">
        <defs>
          <radialGradient id="graph-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" style={{ stopColor: "rgb(var(--accent-rgb))", stopOpacity: 0.22 }} />
            <stop offset="100%" style={{ stopColor: "rgb(var(--accent-rgb))", stopOpacity: 0 }} />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r="92" fill="none" style={{ stroke: ink }} strokeDasharray="2 5" />
        <circle cx={cx} cy={cy} r="66" fill="none" style={{ stroke: ink }} />
        <circle cx={cx} cy={cy} r="72" fill="url(#graph-glow)" />
        {EDGES.map(([a, b], i) => {
          const na = NODES[a];
          const nb = NODES[b];
          if (!na || !nb) return null;
          return (
            <line
              key={i}
              x1={na.x}
              y1={na.y}
              x2={nb.x}
              y2={nb.y}
              style={{ stroke: ink }}
              strokeWidth="1"
              strokeDasharray="2 4"
            />
          );
        })}
        {NODES.map((node) => (
          <g key={node.label}>
            <line x1={cx} y1={cy} x2={node.x} y2={node.y} style={{ stroke: ink }} strokeWidth="1" />
            <circle
              cx={node.x}
              cy={node.y}
              r="6.5"
              style={{ fill: surface, stroke: `rgb(var(--${node.tone}-rgb))` }}
              strokeWidth="1.6"
            />
            <text x={node.x} y={node.y - 14} textAnchor="middle" fontSize="10" style={{ fill: "rgb(var(--muted-rgb))" }}>
              {node.label}
            </text>
          </g>
        ))}
        <circle cx={cx} cy={cy} r="26" style={{ fill: surface, stroke: "rgb(var(--accent-rgb) / 0.45)" }} strokeWidth="1.2" />
        <circle cx={cx} cy={cy} r="5" style={{ fill: "rgb(var(--accent-rgb))" }} />
        <text x={cx} y={cy + 42} textAnchor="middle" fontSize="11.5" fontWeight="600" style={{ fill: "rgb(var(--ink-rgb))" }}>
          程序正义
        </text>
      </svg>
      <p className="mt-1 text-center text-[13px] text-muted-2">节点大小表示关联强度 · 虚线为概念间引用</p>
    </div>
  );
}
