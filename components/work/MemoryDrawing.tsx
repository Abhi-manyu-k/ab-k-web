import { Drawn } from "@/components/work/Drawn";
import { Label, OpenArrow, delay } from "@/components/work/svg";
import { cn } from "@/lib/utils";

/*
 * fleet-memory hero: an orthographic schematic of the archive feedback loop and quarantine cut.
 * Three strata: (1) past ticket closures in the fleet archive (3 hatched cells mark unverified misses),
 * (2) inherited precedent feeding the next-generation agent and closures written back to the archive,
 * (3) confidence pushed from 0.72 past the 0.85 autonomy gate to 0.90.
 *
 * The vertical quarantine / audit cut across the inherited-precedent path is the drawing's one signal mark.
 * Two layouts (wide 520 × 400, narrow 320 × 400) keep every label ≥ 9px.
 */

type P = [number, number];

interface Layout {
  id: string;
  w: number;
  h: number;
  /** Top-left of the 6 × 2 archive schematic. */
  archive: { x: number; y: number; cw: number; ch: number; gx: number; gy: number };
  /** Header y-coordinate for the archive label. */
  archiveTitleY: number;
  /** Legend position for the hatched unverified miss swatch. */
  legend: { x: number; y: number };
  /** Horizontal collector bus y and entry into agent. */
  busY: number;
  trunkX: number;
  precedentY: number;
  shearX: number;
  /** Next-gen agent box. */
  agent: { x: number; y: number; w: number; h: number };
  /** Right vertical write-back rail x. */
  returnX: number;
  /** Position for the write-back loop label. */
  returnLabel: { at: P; lines: string[]; anchor: "start" | "end" };
  /** Horizontal confidence ruler (0.50 → 1.00). */
  ruler: { x0: number; x1: number; y: number };
  /** Bottom datum strip. */
  datumY: number;
}

const WIDE: Layout = {
  id: "md-w",
  w: 520,
  h: 400,
  archive: { x: 24, y: 44, cw: 44, ch: 22, gx: 8, gy: 8 },
  archiveTitleY: 32,
  legend: { x: 218, y: 24 },
  busY: 126,
  trunkX: 78,
  precedentY: 192,
  shearX: 146,
  agent: { x: 214, y: 166, w: 148, h: 52 },
  returnX: 432,
  returnLabel: { at: [442, 114], lines: ["Closure", "write-back"], anchor: "start" },
  ruler: { x0: 24, x1: 496, y: 304 },
  datumY: 368,
};

const NARROW: Layout = {
  id: "md-n",
  w: 320,
  h: 400,
  archive: { x: 12, y: 56, cw: 34, ch: 20, gx: 6, gy: 8 },
  archiveTitleY: 24,
  legend: { x: 12, y: 34 },
  busY: 130,
  trunkX: 44,
  precedentY: 194,
  shearX: 100,
  agent: { x: 152, y: 168, w: 126, h: 52 },
  returnX: 304,
  returnLabel: { at: [304, 24], lines: ["Closure write-back"], anchor: "end" },
  ruler: { x0: 12, x1: 308, y: 306 },
  datumY: 368,
};

// Three unverified misses inside the 6 × 2 archive schematic: (row 0, col 2), (row 1, col 1), (row 1, col 4).
const HATCHED = new Set(["0-2", "1-1", "1-4"]);

function Drawing({ L, className }: { L: Layout; className: string }) {
  const id = L.id;
  const { x: ax, y: ay, cw, ch, gx, gy } = L.archive;
  const cellX = (col: number) => ax + col * (cw + gx);
  const cellY = (row: number) => ay + row * (ch + gy);
  const archiveRight = ax + 6 * cw + 5 * gx;
  const row1Bottom = cellY(1) + ch;

  const drop1X = cellX(1) + cw / 2;
  const drop0X = cellX(2) + cw / 2;
  const channelX = cellX(2) + cw + gx / 2;
  const drop4X = cellX(4) + cw / 2;

  const ag = L.agent;
  const agRight = ag.x + ag.w;
  const agMidY = ag.y + ag.h / 2;
  const returnEntryY = cellY(0) + ch / 2;

  const rx = (v: number) => L.ruler.x0 + ((v - 0.5) / 0.5) * (L.ruler.x1 - L.ruler.x0);
  const x72 = rx(0.72);
  const x85 = rx(0.85);
  const x90 = rx(0.9);
  const ry = L.ruler.y;

  const draw = (ms: number, dur?: number) => ({
    pathLength: 1,
    className: "wk-draw",
    style: dur ? { ...delay(ms), ["--wk-dur" as string]: `${dur}ms` } : delay(ms),
  });

  return (
    <svg
      viewBox={`0 0 ${L.w} ${L.h}`}
      width="100%"
      className={cn("block h-auto", className)}
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
    >
      <title id={`${id}-title`}>fleet-memory: archive feedback loop and quarantine cut</title>
      <desc id={`${id}-desc`}>
        Orthographic schematic in three strata. Top: fleet archive of past ticket closures with three hatched cells
        marking unverified misses. Middle: inherited precedent flows from those closures into the next-generation agent,
        which writes new closures back to the archive; a single vertical quarantine and audit cut severs the unverified
        precedent path. Bottom: confidence scale showing telemetry-only confidence at 0.72 pushed past the 0.85 L3
        autonomy gate to 0.90 under inherited precedent.
      </desc>
      <defs>
        <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--color-ink-2)" strokeWidth="1" />
        </pattern>
        <OpenArrow id={`${id}-arrow`} color="var(--color-ink-2)" />
        <OpenArrow id={`${id}-arrow-ink`} color="var(--color-ink)" gap={4} />
      </defs>

      {/* ── Stratum 1: Fleet archive ── */}
      <Label x={ax} y={L.archiveTitleY} tone="ink-2" fadeAt={40}>
        Fleet archive · past closures
      </Label>
      <g className="wk-fade" style={delay(120)}>
        <rect
          x={L.legend.x}
          y={L.legend.y}
          width="8"
          height="8"
          fill={`url(#${id}-hatch)`}
          stroke="var(--color-ink)"
          strokeWidth="0.9"
        />
        <Label x={L.legend.x + 13} y={L.legend.y + 7.5} tone="muted">
          Unverified miss
        </Label>
      </g>

      {[0, 1].flatMap((row) =>
        [0, 1, 2, 3, 4, 5].map((col) => {
          const key = `${row}-${col}`;
          const hatched = HATCHED.has(key);
          const idx = row * 6 + col;
          return (
            <g key={key}>
              {hatched && (
                <rect
                  x={cellX(col)}
                  y={cellY(row)}
                  width={cw}
                  height={ch}
                  fill={`url(#${id}-hatch)`}
                  className="wk-fade"
                  style={delay(160 + idx * 18)}
                />
              )}
              <rect
                x={cellX(col)}
                y={cellY(row)}
                width={cw}
                height={ch}
                fill="none"
                stroke={hatched ? "var(--color-ink)" : "var(--color-line-strong)"}
                strokeWidth={hatched ? 1.25 : 0.9}
                {...draw(idx * 18, 420)}
              />
            </g>
          );
        }),
      )}

      {/* ── Stratum 2: Inherited precedent (archive → agent) ── */}
      <g fill="none" stroke="var(--color-ink-2)" strokeWidth="0.9">
        <path d={`M${drop1X} ${row1Bottom}V${L.busY}`} {...draw(260, 420)} />
        <path
          d={`M${drop0X} ${cellY(0) + ch}V${cellY(0) + ch + gy / 2}H${channelX}V${L.busY}`}
          {...draw(300, 460)}
        />
        <path d={`M${drop4X} ${row1Bottom}V${L.busY}`} {...draw(340, 420)} />
        <path
          d={`M${drop4X} ${L.busY}H${L.trunkX}V${L.precedentY}H${ag.x - 2}`}
          markerEnd={`url(#${id}-arrow)`}
          {...draw(400, 560)}
        />
      </g>
      <Label x={L.trunkX + 10} y={L.busY + 18} tone="muted" fadeAt={520}>
        Inherited precedent
      </Label>

      {/* Next-gen agent node */}
      <rect
        x={ag.x}
        y={ag.y}
        width={ag.w}
        height={ag.h}
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="1.25"
        {...draw(480, 520)}
      />
      <g className="wk-fade" style={delay(620)}>
        <Label x={ag.x + ag.w / 2} y={ag.y + 23} textAnchor="middle" size={10} tone="ink">
          Next-gen agent
        </Label>
        <Label x={ag.x + ag.w / 2} y={ag.y + 37} textAnchor="middle" tone="muted">
          Triage · L3 policy
        </Label>
      </g>

      {/* Closure write-back loop: agent → archive */}
      <path
        d={`M${agRight} ${agMidY}H${L.returnX}V${returnEntryY}H${archiveRight + 2}`}
        fill="none"
        stroke="var(--color-ink-2)"
        strokeWidth="0.9"
        strokeDasharray="4 3"
        markerEnd={`url(#${id}-arrow)`}
        className="wk-fade"
        style={delay(680)}
      />
      <g className="wk-fade" style={delay(740)}>
        {L.returnLabel.lines.map((line, i) => (
          <Label
            key={line}
            x={L.returnLabel.at[0]}
            y={L.returnLabel.at[1] + i * 12}
            textAnchor={L.returnLabel.anchor}
            tone="muted"
          >
            {line}
          </Label>
        ))}
      </g>

      {/* ── The ONE signal mark: vertical quarantine / audit shear cut ── */}
      <line
        x1={L.shearX}
        y1={L.precedentY - 24}
        x2={L.shearX}
        y2={L.precedentY + 24}
        stroke="var(--color-signal)"
        strokeWidth="1.5"
        {...draw(780, 380)}
      />
      <circle
        cx={L.shearX}
        cy={L.precedentY + 24}
        r="3"
        fill="var(--color-signal)"
        className="wk-drop"
        style={delay(920)}
      />
      <g className="wk-fade" style={delay(960)}>
        <Label x={L.shearX} y={L.precedentY + 40} textAnchor="middle" tone="signal">
          Quarantine / audit
        </Label>
      </g>

      {/* ── Stratum 3: Confidence ruler & 0.85 L3 gate ── */}
      <line
        x1={ag.x + ag.w / 2}
        y1={ag.y + ag.h}
        x2={ag.x + ag.w / 2}
        y2={ry - 34}
        stroke="var(--color-line-strong)"
        strokeDasharray="2 3"
        className="wk-fade"
        style={delay(660)}
      />

      <Label x={L.ruler.x0} y={ry - 22} tone="ink-2" fadeAt={720}>
        Confidence
      </Label>

      <line
        x1={L.ruler.x0}
        x2={L.ruler.x1}
        y1={ry}
        y2={ry}
        stroke="var(--color-line-strong)"
        {...draw(700, 440)}
      />
      <g className="wk-fade" style={delay(820)}>
        {[0.5, 0.75, 1.0].map((v) => (
          <g key={v}>
            <line x1={rx(v)} x2={rx(v)} y1={ry - 3} y2={ry + 3} stroke="var(--color-line-strong)" />
            <Label x={rx(v)} y={ry + 34} textAnchor={v === 0.5 ? "start" : v === 1 ? "end" : "middle"} tone="faint" caps={false}>
              {v.toFixed(2)}
            </Label>
          </g>
        ))}
      </g>

      <g className="wk-fade" style={delay(860)}>
        <line
          x1={x85}
          x2={x85}
          y1={ry - 16}
          y2={ry + 16}
          stroke="var(--color-ink-2)"
          strokeDasharray="3 2"
        />
        <Label x={x85} y={ry - 22} textAnchor="middle" tone="ink-2">
          L3 gate · 0.85
        </Label>
      </g>

      <line
        x1={x72 + 4}
        y1={ry}
        x2={x90}
        y2={ry}
        stroke="var(--color-ink)"
        strokeWidth="1.25"
        markerEnd={`url(#${id}-arrow-ink)`}
        className="wk-fade"
        style={delay(920)}
      />
      <circle
        cx={x72}
        cy={ry}
        r="3.5"
        fill="var(--color-paper)"
        stroke="var(--color-ink)"
        strokeWidth="1.25"
        className="wk-drop"
        style={delay(880)}
      />
      <circle
        cx={x90}
        cy={ry}
        r="3.5"
        fill="var(--color-ink)"
        className="wk-drop"
        style={delay(980)}
      />
      <g className="wk-fade" style={delay(1020)}>
        <Label x={x72} y={ry + 18} textAnchor="middle" tone="muted" caps={false}>
          0.72
        </Label>
        <Label x={x90} y={ry + 18} textAnchor="middle" tone="ink" caps={false}>
          0.90
        </Label>
      </g>

      {/* ── Bottom datum strip ── */}
      <line
        x1={L.ruler.x0}
        x2={L.ruler.x1}
        y1={L.datumY}
        y2={L.datumY}
        stroke="var(--color-line)"
        className="wk-fade"
        style={delay(980)}
      />
      <Label x={L.ruler.x0} y={L.datumY + 16} tone="muted" fadeAt={1040}>
        6 fleets · 180 runs · archive to contract
      </Label>
    </svg>
  );
}

export function MemoryDrawing({ className }: { className?: string }) {
  return (
    <Drawn data-xray="Figure" className={cn("wk wk-cq mem", className)}>
      <Drawing L={WIDE} className="wk-wide max-w-[37.5rem]" />
      <Drawing L={NARROW} className="wk-narrow max-w-[26rem]" />
    </Drawn>
  );
}
