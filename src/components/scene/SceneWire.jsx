import { useId } from "react";

const ISO_X = 0.866;
const ISO_Y = 0.5;

function iso(x, y, z) {
  return { x: (x - y) * ISO_X, y: (x + y) * ISO_Y - z };
}

function toPoints(points) {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

/**
 * Renders a declarative scene (rooms + placements) as an isometric wireframe.
 * Pure SVG, so it renders on the server and needs no WebGL.
 */
export default function SceneWire({ scene, accent, className = "", height = 260, labels = false }) {
  const uid = useId().replace(/[:]/g, "");
  const W = 400;
  const H = height;
  const PAD = 26;
  const acc = accent || scene?.palette?.accent || "#d4ff3f";
  const rooms = scene?.rooms || [];
  const placements = scene?.placements || [];

  const shapes = rooms
    .map((room) => {
      const h = room.h ?? 3;
      const c = [
        [room.x, room.y],
        [room.x + room.w, room.y],
        [room.x + room.w, room.y + room.d],
        [room.x, room.y + room.d],
      ];
      return {
        room,
        floor: c.map(([x, y]) => iso(x, y, 0)),
        top: c.map(([x, y]) => iso(x, y, h)),
        front: [
          iso(room.x, room.y + room.d, 0),
          iso(room.x + room.w, room.y + room.d, 0),
          iso(room.x + room.w, room.y + room.d, h),
          iso(room.x, room.y + room.d, h),
        ],
        side: [
          iso(room.x + room.w, room.y, 0),
          iso(room.x + room.w, room.y + room.d, 0),
          iso(room.x + room.w, room.y + room.d, h),
          iso(room.x + room.w, room.y, h),
        ],
        depth: room.x + room.y + (room.w + room.d) / 2,
      };
    })
    .sort((a, b) => a.depth - b.depth);

  const marks = placements.map((p) => {
    const base = iso(p.x, p.y, 0);
    const top = iso(p.x, p.y, 1.6);
    return { base, top };
  });

  const all = [
    ...shapes.flatMap((s) => [...s.floor, ...s.top]),
    ...marks.flatMap((m) => [m.base, m.top]),
  ];
  if (!all.length) return <div className={className} />;

  const xs = all.map((p) => p.x);
  const ys = all.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = Math.min((W - PAD * 2) / Math.max(maxX - minX, 1), (H - PAD * 2) / Math.max(maxY - minY, 1));
  const tx = W / 2 - ((minX + maxX) / 2) * scale;
  const ty = H / 2 - ((minY + maxY) / 2) * scale;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={scene?.name || "Scene preview"}>
      <defs>
        <linearGradient id={`wall-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={acc} stopOpacity="0.22" />
          <stop offset="100%" stopColor={acc} stopOpacity="0.02" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`}>
          <stop offset="0%" stopColor={acc} stopOpacity="0.35" />
          <stop offset="100%" stopColor={acc} stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx={W / 2} cy={H / 2 + 20} rx={W / 3} ry={H / 3.2} fill={`url(#glow-${uid})`} />

      <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(3)})`}>
        {shapes.map((s) => (
          <g key={s.room.id || s.room.label}>
            <polygon
              points={toPoints(s.floor)}
              fill={scene?.palette?.floor || "#0c0f15"}
              fillOpacity="0.85"
              stroke={acc}
              strokeOpacity="0.35"
              strokeWidth={0.06}
            />
            <polygon points={toPoints(s.front)} fill={`url(#wall-${uid})`} stroke={acc} strokeOpacity="0.28" strokeWidth={0.06} />
            <polygon points={toPoints(s.side)} fill={`url(#wall-${uid})`} stroke={acc} strokeOpacity="0.18" strokeWidth={0.06} />
            <polygon points={toPoints(s.top)} fill="none" stroke={acc} strokeOpacity="0.55" strokeWidth={0.08} />
            {labels && (
              <text
                x={iso(s.room.x + s.room.w / 2, s.room.y + s.room.d / 2, 0).x}
                y={iso(s.room.x + s.room.w / 2, s.room.y + s.room.d / 2, 0).y}
                fill={acc}
                fillOpacity="0.75"
                fontSize="0.8"
                fontFamily="monospace"
                textAnchor="middle"
              >
                {s.room.label}
              </text>
            )}
          </g>
        ))}

        {marks.map((m, i) => (
          <g key={`m-${i}`}>
            <line x1={m.base.x} y1={m.base.y} x2={m.top.x} y2={m.top.y} stroke={acc} strokeWidth={0.14} strokeLinecap="round" />
            <circle cx={m.top.x} cy={m.top.y} r={0.16} fill={acc} />
          </g>
        ))}
      </g>
    </svg>
  );
}