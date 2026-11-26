import { Drawn } from "@/components/work/Drawn";
import { DimArrow, Label, delay } from "@/components/work/svg";
import { cn } from "@/lib/utils";

/*
 * The Autonomy Dividend hero: the ABK-AL staircase in elevation, with what each step is worth left as unknown
 * dimensions. The L2 → L3 riser's dimension is the drawing's one signal mark.
 *
 * Each riser is dimensioned in the open space left of it, above the lower tread (the right side of a riser is inside
 * the next step). Two layouts of the same drawing: wide (520 × 380) where its box is at least 520px, narrow
 * (320 × 344) below, so the labels are never scaled under 9px (work.css, container query).
 * Entrance: the outline draws, then the dimensions, then the labels fade in.
 */

type P = [number, number];

interface Layout {
  id: string;
  w: number;
  h: number;
  x0: number;
  col: number;
  base: number;
  h0: number;
  step: number;
  dimOff: number;
  /** Inset of the level labels from the left edge of their step. */
  inset: number;
  names: string[][];
  note: { at: P; lines: string[]; leader: P[] };
  title: { x: number; y: number };
}

const WIDE: Layout = {
  id: "dd-w",
  w: 520,
  h: 380,
  x0: 40,
  col: 84,
  base: 292,
  h0: 70,
  step: 44,
  dimOff: 12,
  inset: 8,
  names: [["Informs"], ["Recommends"], ["With", "approval"], ["Within", "policy"], ["Acts &", "reports"]],
  note: {
    at: [246, 62],
    lines: ["The step the framework calls hard"],
    leader: [
      [250, 59],
      [257, 59],
      [279.5, 101],
    ],
  },
  title: { x: 404, y: 334 },
};

const NARROW: Layout = {
  id: "dd-n",
  w: 320,
  h: 344,
  x0: 8,
  col: 60,
  base: 262,
  h0: 56,
  step: 36,
  dimOff: 10,
  inset: 6,
  names: [["Informs"], ["Recom-", "mends"], ["With", "approval"], ["Within", "policy"], ["Acts &", "reports"]],
  note: {
    at: [150, 56],
    lines: ["The step the framework", "calls hard"],
    leader: [
      [154, 65],
      [160, 65],
      [177.5, 110],
    ],
  },
  title: { x: 204, y: 300 },
};

const LEVELS = ["L0", "L1", "L2", "L3", "L4"];
const SIGNAL_RISER = 2; // the riser from L2 to L3

const OUTLINE = 800;
const DIM = (i: number) => 520 + i * 70;
const LABEL = (i: number) => 800 + i * 40;

function Drawing({ L, className }: { L: Layout; className: string }) {
  const id = L.id;
  const xs = Array.from({ length: 6 }, (_, i) => L.x0 + i * L.col);
  const treads = LEVELS.map((_, i) => L.base - (L.h0 + i * L.step));
  const right = xs[5];
  const outline = `M${L.x0} ${L.base}V${treads[0]}${treads.map((t, i) => (i === 0 ? "" : `H${xs[i]}V${t}`)).join("")}H${right}V${L.base}Z`;
  const riskY = L.base + 26;

  return (
    <svg
      viewBox={`0 0 ${L.w} ${L.h}`}
      width="100%"
      className={cn("block h-auto", className)}
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
    >
      <title id={`${id}-title`}>The Autonomy Dividend: the autonomy staircase with its values still unknown</title>
      <desc id={`${id}-desc`}>
        Elevation of the five ABK-AL levels as a staircase: L0 informs, L1 recommends, L2 acts with approval, L3 acts
        within policy, L4 acts and reports. What each of the four steps is worth is an unknown dimension; the step from
        L2 to L3 is the one the framework calls hard. The risk across the whole staircase is unknown too. The dividend is
        to be measured.
      </desc>
      <defs>
        <DimArrow id={`${id}-dim`} color="var(--color-muted)" />
        <DimArrow id={`${id}-dim-signal`} color="var(--color-signal)" />
      </defs>

      {/* Outline: one pen stroke up the staircase and back along the base */}
      <path
        d={outline}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="1.25"
        strokeLinejoin="miter"
        pathLength={1}
        className="wk-draw"
        style={{ ...delay(0), ["--wk-dur" as string]: `${OUTLINE}ms` }}
      />
      {/* Each riser continues down to the base, so the five levels read as blocks */}
      <g stroke="var(--color-line-strong)" className="wk-fade" style={delay(320)}>
        {xs.slice(1, 5).map((x, i) => (
          <line key={x} x1={x} x2={x} y1={treads[i]} y2={L.base} />
        ))}
      </g>

      {/* Riser dimensions */}
      {xs.slice(1, 5).map((r, i) => {
        const signal = i === SIGNAL_RISER;
        const X = r - L.dimOff;
        const bottom = treads[i];
        const top = treads[i + 1];
        const color = signal ? "var(--color-signal)" : "var(--color-muted)";
        const marker = `url(#${id}-${signal ? "dim-signal" : "dim"})`;
        return (
          <g key={r} className="wk-fade" style={delay(DIM(i))}>
            <line x1={r - 2} x2={X - 5} y1={top} y2={top} stroke={color} strokeWidth="0.75" />
            <line x1={X} x2={X} y1={bottom - 0.5} y2={top + 0.5} stroke={color} strokeWidth="0.75" markerStart={marker} markerEnd={marker} />
            <Label x={X - 6} y={(top + bottom) / 2 + 4} textAnchor="end" size={11} tone={signal ? "signal" : "muted"}>
              {signal ? "Worth ?" : "?"}
            </Label>
          </g>
        );
      })}

      {/* The step the framework calls hard */}
      <g className="wk-fade" style={delay(900)}>
        {L.note.lines.map((line, k) => (
          <Label key={line} x={L.note.at[0]} y={L.note.at[1] + k * 12} textAnchor="end" tone="signal">
            {line}
          </Label>
        ))}
        <polyline
          points={L.note.leader.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth="0.75"
        />
        <circle cx={L.note.leader[2][0]} cy={L.note.leader[2][1]} r="1.75" fill="var(--color-signal)" />
      </g>

      {/* Risk, across the whole staircase */}
      <g className="wk-fade" style={delay(620)}>
        <g stroke="var(--color-muted)" strokeWidth="0.75">
          <line x1={L.x0} x2={L.x0} y1={L.base + 4} y2={riskY + 4} />
          <line x1={right} x2={right} y1={L.base + 4} y2={riskY + 4} />
          <line
            x1={L.x0 + 0.5}
            x2={right - 0.5}
            y1={riskY}
            y2={riskY}
            markerStart={`url(#${id}-dim)`}
            markerEnd={`url(#${id}-dim)`}
          />
        </g>
        <Label x={(L.x0 + right) / 2} y={riskY - 6} textAnchor="middle" size={11}>
          Risk ?
        </Label>
      </g>

      {/* Level labels, under each tread */}
      {LEVELS.map((lv, i) => (
        <g key={lv} className="wk-fade" style={delay(LABEL(i))}>
          <Label x={xs[i] + L.inset} y={treads[i] + 20} size={11} tone="ink" caps={false} style={{ letterSpacing: "0.04em" }}>
            {lv}
          </Label>
          {L.names[i].map((line, k) => (
            <Label key={line} x={xs[i] + L.inset} y={treads[i] + 34 + k * 11}>
              {line}
            </Label>
          ))}
        </g>
      ))}

      {/* Title block */}
      <g className="wk-fade" style={delay(720)}>
        <rect x={L.title.x} y={L.title.y} width="104" height="34" fill="none" stroke="var(--color-line-strong)" />
        <Label x={L.title.x + 8} y={L.title.y + 14}>
          Dividend
        </Label>
        <Label x={L.title.x + 8} y={L.title.y + 26} tone="ink-2">
          To be measured
        </Label>
      </g>
    </svg>
  );
}

export function DividendDrawing({ className }: { className?: string }) {
  return (
    <Drawn data-xray="Figure" className={cn("wk wk-cq dd", className)}>
      <Drawing L={WIDE} className="wk-wide max-w-[37.5rem]" />
      <Drawing L={NARROW} className="wk-narrow max-w-[26rem]" />
    </Drawn>
  );
}
