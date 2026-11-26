import { Drawn } from "@/components/work/Drawn";
import { Label, OpenArrow, delay } from "@/components/work/svg";
import { cn } from "@/lib/utils";

/*
 * fleet-lab hero: an exploded detail drawing of the simulated fleet. Four views read top-left → bottom-right, each
 * linked to the next by a detail circle and a leader: the fleet (A), one tool (B), one chamber's susceptor (C), one
 * wafer (D). The chamber where the fault is planted is the drawing's one signal mark.
 *
 * Two layouts of the same drawing: wide (520 × 400) where its box is at least 520px, narrow (320 × 400) below, so
 * the 9px labels are never scaled under 9px (work.css, container query). Entrance: the views draw A → D, 150ms apart.
 */

type P = [number, number];

interface Layout {
  id: string;
  w: number;
  h: number;
  /** Top-left of the 3 × 2 block of sites. */
  a: P;
  /** Centre of the tool. */
  b: P;
  /** Centre and radius of the susceptor. */
  c: P;
  cr: number;
  /** Centre and radius of the wafer. */
  d: P;
  dr: number;
  labels: { a: P; b: P; c: P; d: P };
  waferTitle: string[];
  leaders: [P, P][]; // A → B, B → C, C → D
  note: { at: P; anchor: "start" | "end"; leader: [P, P] };
}

const WIDE: Layout = {
  id: "fd-w",
  w: 520,
  h: 400,
  a: [24, 44],
  b: [300, 104],
  c: [110, 282],
  cr: 58,
  d: [386, 282],
  dr: 62,
  labels: { a: [24, 118], b: [240, 172], c: [52, 362], d: [324, 362] },
  waferTitle: ["Wafer · 9 measurement sites"],
  leaders: [
    [
      [148, 50],
      [272, 56],
    ],
    [
      [239, 124],
      [152, 228],
    ],
    [
      [158, 264],
      [314, 274],
    ],
  ],
  note: {
    at: [340, 26],
    anchor: "start",
    leader: [
      [352, 46],
      [349, 86],
    ],
  },
};

const NARROW: Layout = {
  id: "fd-n",
  w: 320,
  h: 400,
  a: [12, 60],
  b: [236, 114],
  c: [80, 290],
  cr: 56,
  d: [242, 292],
  dr: 58,
  labels: { a: [12, 134], b: [176, 180], c: [24, 368], d: [184, 368] },
  waferTitle: ["Wafer", "9 measurement sites"],
  leaders: [
    [
      [136, 66],
      [212, 72],
    ],
    [
      [175, 132],
      [121, 238],
    ],
    [
      [126, 274],
      [176, 284],
    ],
  ],
  note: {
    at: [306, 18],
    anchor: "end",
    leader: [
      [300, 38],
      [289, 96],
    ],
  },
};

const VIEW = { a: 0, b: 150, c: 300, d: 450 };
const LABELS_AFTER = 450;
const CIRCLE_AFTER = 350;

const SITE_W = 30;
const SITE_H = 20;

/** Two or three lines under a view: the view label (ink-2), then what it shows. */
function ViewLabel({ at, lines, d }: { at: P; lines: { text: string; tone?: "muted" | "faint" }[]; d: number }) {
  return (
    <g className="wk-fade" style={delay(d)}>
      {lines.map((l, i) => (
        <Label key={l.text} x={at[0]} y={at[1] + i * 12} tone={i === 0 ? "ink-2" : (l.tone ?? "muted")}>
          {l.text}
        </Label>
      ))}
    </g>
  );
}

/** A detail circle (thin, dashed) with its letter. */
function DetailCircle({ c, r, letter, at, d }: { c: P; r: number; letter: string; at: P; d: number }) {
  return (
    <g className="wk-fade" style={delay(d)}>
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke="var(--color-ink-2)" strokeDasharray="4 3" />
      <Label x={at[0]} y={at[1]} tone="ink-2" textAnchor="middle">
        {letter}
      </Label>
    </g>
  );
}

function Drawing({ L, className }: { L: Layout; className: string }) {
  const [ax, ay] = L.a;
  const [bx, by] = L.b;
  const [cx, cy] = L.c;
  const [dx, dy] = L.d;
  const id = L.id;

  // A: the circled site is the top-right one.
  const site: P = [ax + 2 * 42 + SITE_W / 2, ay + SITE_H / 2];

  // B: chambers on three sides of the transfer chamber; the load lock below. Right chamber = the planted fault.
  const chamber = { left: [bx - 43, by] as P, top: [bx, by - 43] as P, right: [bx + 43, by] as P };

  // C: six pockets on a pitch circle; the circled one leads to D.
  const pitch = L.cr * 0.58;
  const pockets = [-90, -30, 30, 90, 150, 210].map((deg) => {
    const t = (deg * Math.PI) / 180;
    return [cx + pitch * Math.cos(t), cy + pitch * Math.sin(t)] as P;
  });
  const pocketR = L.cr * 0.24;
  const circled = pockets[1];

  // D: wafer with a flat at the bottom; nine measurement sites.
  const r = L.dr;
  const fy = r * 0.9;
  const fx = Math.sqrt(r * r - fy * fy);
  const mid = r * 0.5;
  const outer = r * 0.8 * Math.SQRT1_2;
  const sites: P[] = [
    [0, 0],
    [0, -mid],
    [mid, 0],
    [0, mid],
    [-mid, 0],
    [-outer, -outer],
    [outer, -outer],
    [outer, outer],
    [-outer, outer],
  ];

  const draw = (ms: number) => ({ pathLength: 1, className: "wk-draw", style: delay(ms) });

  return (
    <svg
      viewBox={`0 0 ${L.w} ${L.h}`}
      width="100%"
      className={cn("block h-auto", className)}
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
    >
      <title id={`${id}-title`}>fleet-lab: the simulated fleet, from fleet to wafer</title>
      <desc id={`${id}-desc`}>
        Exploded detail drawing. View A: a fleet of six sites. Detail B: one tool, four per site, with three process
        chambers round a transfer chamber; a fault is planted in one chamber, with its cause, chamber and onset known.
        Detail C: the chamber&apos;s susceptor with six wafer pockets. Detail D: one wafer, measured at nine sites.
      </desc>
      <defs>
        <OpenArrow id={`${id}-arrow`} color="var(--color-ink-2)" />
        <OpenArrow id={`${id}-arrow-signal`} color="var(--color-signal)" />
      </defs>

      {/* ── A · Fleet ── */}
      <g fill="none" stroke="var(--color-ink)" strokeWidth="1.25">
        {[0, 1].flatMap((row) =>
          [0, 1, 2].map((col) => (
            <rect
              key={`${row}-${col}`}
              x={ax + col * 42}
              y={ay + row * 32}
              width={SITE_W}
              height={SITE_H}
              {...draw(VIEW.a + (row * 3 + col) * 20)}
            />
          )),
        )}
      </g>
      <DetailCircle c={site} r={23} letter="B" at={[site[0] + 20, site[1] - 20]} d={VIEW.a + CIRCLE_AFTER} />
      <ViewLabel
        at={L.labels.a}
        lines={[{ text: "View A" }, { text: "Fleet · 6 sites" }]}
        d={VIEW.a + LABELS_AFTER}
      />

      {/* ── B · Tool ── */}
      <g fill="none" stroke="var(--color-ink)">
        <rect x={bx - 20} y={by - 20} width="40" height="40" strokeWidth="1.25" {...draw(VIEW.b)} />
        {/* slit valves */}
        <g strokeWidth="1">
          <rect x={bx - 26} y={by - 5} width="6" height="10" {...draw(VIEW.b + 120)} />
          <rect x={bx + 20} y={by - 5} width="6" height="10" {...draw(VIEW.b + 120)} />
          <rect x={bx - 5} y={by - 26} width="10" height="6" {...draw(VIEW.b + 120)} />
          <rect x={bx - 5} y={by + 20} width="10" height="6" {...draw(VIEW.b + 120)} />
        </g>
        {/* process chambers */}
        <circle cx={chamber.left[0]} cy={chamber.left[1]} r="17" strokeWidth="1.25" {...draw(VIEW.b + 60)} />
        <circle cx={chamber.top[0]} cy={chamber.top[1]} r="17" strokeWidth="1.25" {...draw(VIEW.b + 90)} />
        <circle
          cx={chamber.right[0]}
          cy={chamber.right[1]}
          r="17"
          strokeWidth="1.25"
          stroke="var(--color-signal)"
          {...draw(VIEW.b + 120)}
        />
        <g stroke="var(--color-line-strong)" strokeWidth="0.75" strokeDasharray="2 2" className="wk-fade" style={delay(VIEW.b + 300)}>
          {Object.values(chamber).map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="10" />
          ))}
        </g>
        {/* load lock */}
        <rect x={bx - 15} y={by + 26} width="30" height="18" strokeWidth="1.25" {...draw(VIEW.b + 150)} />
        <line x1={bx} y1={by + 26} x2={bx} y2={by + 44} strokeWidth="0.75" {...draw(VIEW.b + 250)} />
      </g>
      <DetailCircle
        c={chamber.left}
        r={24}
        letter="C"
        at={[chamber.left[0] - 32, chamber.left[1] + 3]}
        d={VIEW.b + CIRCLE_AFTER}
      />
      <ViewLabel
        at={L.labels.b}
        lines={[{ text: "Detail B" }, { text: "Tool · 3 chambers" }, { text: "×4 per site", tone: "faint" }]}
        d={VIEW.b + LABELS_AFTER}
      />

      {/* ── C · Susceptor ── */}
      <g fill="none" stroke="var(--color-ink)">
        <circle cx={cx} cy={cy} r={L.cr} strokeWidth="1.25" {...draw(VIEW.c)} />
        {pockets.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={pocketR} strokeWidth="1" {...draw(VIEW.c + 80 + i * 30)} />
        ))}
      </g>
      <g stroke="var(--color-line-strong)" strokeWidth="0.75" fill="none" className="wk-fade" style={delay(VIEW.c + 260)}>
        <circle cx={cx} cy={cy} r={pitch} strokeDasharray="10 2 2 2" />
        <path d={`M${cx - 7} ${cy}H${cx + 7}M${cx} ${cy - 7}V${cy + 7}`} />
      </g>
      <DetailCircle
        c={circled}
        r={pocketR + 4}
        letter="D"
        at={[circled[0] + pocketR + 6, circled[1] - pocketR - 4]}
        d={VIEW.c + CIRCLE_AFTER}
      />
      <ViewLabel
        at={L.labels.c}
        lines={[{ text: "Detail C" }, { text: "Susceptor · 6 pockets" }]}
        d={VIEW.c + LABELS_AFTER}
      />

      {/* ── D · Wafer ── */}
      <path
        d={`M${dx - fx} ${dy + fy}A${r} ${r} 0 1 1 ${dx + fx} ${dy + fy}Z`}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="1.25"
        {...draw(VIEW.d)}
      />
      <path
        d={`M${dx - r - 6} ${dy}H${dx + r + 6}M${dx} ${dy - r - 6}V${dy + fy + 6}`}
        stroke="var(--color-line-strong)"
        strokeWidth="0.75"
        strokeDasharray="10 2 2 2"
        className="wk-fade"
        style={delay(VIEW.d + 200)}
      />
      <g fill="var(--color-ink)">
        {sites.map(([x, y], i) => (
          <circle key={i} cx={dx + x} cy={dy + y} r="2.25" className="wk-drop" style={delay(VIEW.d + 250 + i * 25)} />
        ))}
      </g>
      <ViewLabel
        at={L.labels.d}
        lines={[{ text: "Detail D" }, ...L.waferTitle.map((text) => ({ text }))]}
        d={VIEW.d + LABELS_AFTER}
      />

      {/* Leaders: each detail circle → the next view */}
      {L.leaders.map(([from, to], i) => (
        <line
          key={i}
          x1={from[0]}
          y1={from[1]}
          x2={to[0]}
          y2={to[1]}
          stroke="var(--color-ink-2)"
          strokeWidth="0.75"
          markerEnd={`url(#${id}-arrow)`}
          className="wk-fade"
          style={delay([VIEW.b, VIEW.c, VIEW.d][i] + CIRCLE_AFTER + 60)}
        />
      ))}

      {/* The planted fault */}
      <g className="wk-fade" style={delay(900)}>
        <line
          x1={L.note.leader[0][0]}
          y1={L.note.leader[0][1]}
          x2={L.note.leader[1][0]}
          y2={L.note.leader[1][1]}
          stroke="var(--color-signal)"
          strokeWidth="0.75"
          markerEnd={`url(#${id}-arrow-signal)`}
        />
        <Label x={L.note.at[0]} y={L.note.at[1]} tone="signal" textAnchor={L.note.anchor}>
          Fault planted here
        </Label>
        <Label x={L.note.at[0]} y={L.note.at[1] + 12} textAnchor={L.note.anchor}>
          Cause · chamber · onset known
        </Label>
      </g>
    </svg>
  );
}

export function FleetDrawing({ className }: { className?: string }) {
  return (
    <Drawn data-xray="Figure" className={cn("wk wk-cq fd", className)}>
      <Drawing L={WIDE} className="wk-wide max-w-[37.5rem]" />
      <Drawing L={NARROW} className="wk-narrow max-w-[26rem]" />
    </Drawn>
  );
}
