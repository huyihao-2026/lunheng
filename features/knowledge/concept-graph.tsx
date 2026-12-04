const NODES = [
  { label: "实质正义", x: 62, y: 72, tone: "#C8A15E" },
  { label: "无知之幕", x: 276, y: 70, tone: "#8FAF9E" },
  { label: "程序性权利", x: 72, y: 190, tone: "#D8B48A" },
  { label: "功利主义", x: 270, y: 188, tone: "#C8A15E" },
  { label: "社会契约", x: 170, y: 34, tone: "#8FAF9E" },
];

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
  return (
    <div className="relative mt-2">
      <svg viewBox="0 0 340 236" className="w-full" role="img" aria-label="以程序正义为中心的概念图谱">
        <defs>
          <radialGradient id="graph-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E89A4A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#E89A4A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r="92" fill="none" stroke="rgba(74,58,42,0.08)" strokeDasharray="2 5" />
        <circle cx={cx} cy={cy} r="66" fill="none" stroke="rgba(74,58,42,0.06)" />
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
              stroke="rgba(74,58,42,0.14)"
              strokeWidth="1"
              strokeDasharray="2 4"
            />
          );
        })}
        {NODES.map((node) => (
          <g key={node.label}>
            <line x1={cx} y1={cy} x2={node.x} y2={node.y} stroke="rgba(74,58,42,0.12)" strokeWidth="1" />
            <circle cx={node.x} cy={node.y} r="6.5" fill="#FBF7F0" stroke={node.tone} strokeWidth="1.6" />
            <text x={node.x} y={node.y - 14} textAnchor="middle" fontSize="10" fill="#6B5D4D">
              {node.label}
            </text>
          </g>
        ))}
        <circle cx={cx} cy={cy} r="26" fill="#FBF7F0" stroke="rgba(232,154,74,0.45)" strokeWidth="1.2" />
        <circle cx={cx} cy={cy} r="5" fill="#E89A4A" />
        <text x={cx} y={cy + 42} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#2B2723">
          程序正义
        </text>
      </svg>
      <p className="mt-1 text-center text-[9px] text-muted-2">节点大小表示关联强度 · 虚线为概念间引用</p>
    </div>
  );
}
