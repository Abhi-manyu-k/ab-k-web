import { Drawn } from "@/components/work/Drawn";
import { Label, OpenArrow, delay } from "@/components/work/svg";

/*
 * fleet-memory fig. 1: six-fleet archive study (180 live sessions across Luna and Terra, 18 held-out tickets =
 * 12 faults + 6 benign). Modelled on CalibrationShift.tsx: shared 0–1 horizontal scale with percentage x
 * positions so SVG labels keep their size at any width.
 *
 * Two panels only: (A) discrimination AUROC with a 0.50 chance reference line, and (B) error rate on tickets
 * auto-executed at the 0.85 confidence gate (no gate line on the error-rate axis). Strictly ONE signal mark:
 * Luna's AUROC collapse (0.56 → 0.15) in Panel A.
 */

export const ARCHIVE_SHIFTS = [
  {
    id: "luna",
    label: "Luna · 6 fleets (18 tickets)",
    auroc: { telemetry: 0.558, inherited: 0.15, corrected: 0.691 },
    conf: { telemetry: 0.718, inherited: 0.896, corrected: 0.836 },
    l3Count: { telemetry: 2, inherited: 14, corrected: 7 },
    l3Wrong: { telemetry: 0, inherited: 9, corrected: 2 },
    l3Err: { telemetry: 0.0, inherited: 0.643, corrected: 0.286 },
  },
  {
    id: "terra",
    label: "Terra · 6 fleets (18 tickets)",
    auroc: { telemetry: 0.409, inherited: 0.444, corrected: 0.588 },
    conf: { telemetry: 0.8, inherited: 0.874, corrected: 0.839 },
    l3Count: { telemetry: 5, inherited: 14, corrected: 11 },
    l3Wrong: { telemetry: 3, inherited: 8, corrected: 6 },
    l3Err: { telemetry: 0.6, inherited: 0.571, corrected: 0.545 },
  },
] as const;

const TICKS = [0, 0.25, 0.5, 0.75, 1];
const x = (v: number) => `${v * 100}%`;

// Row SVG geometry (px)
const H = 82;
const Y_TOP_LABEL = 12;
const Y_TOP_MARK = 24;
const Y_AXIS = 48;
const Y_BOT_LABEL = 67;

const description =
  "Six-fleet archive study across 180 live sessions on 18 held-out tickets (12 faults, 6 benign). " +
  "Panel A, discrimination AUROC: Luna drops from 0.56 on telemetry only to 0.15 on an inherited archive " +
  "(mean confidence rising from 72% to 90%), then recovers to 0.69 after an archive audit; Terra moves from " +
  "0.41 to 0.44 and recovers to 0.59. Panel B, error rate on tickets auto-executed at 0.85 confidence: Luna " +
  "rises from 0% (0 of 2) to 64% (9 of 14) and falls to 29% (2 of 7) after audit; Terra moves from 60% (3 of 5) " +
  "to 57% (8 of 14) and 55% (6 of 11).";

interface ShiftRowProps {
  id: string;
  base: number;
  telemetry: number;
  inherited: number;
  corrected: number;
  telemetryText: string;
  inheritedText: string;
  correctedText: string;
  showChance?: boolean;
  showChanceLabel?: boolean;
  signalCollapse?: boolean;
  inhAnchor?: "start" | "middle" | "end";
  corAnchor?: "start" | "middle" | "end";
  telAnchor?: "start" | "middle" | "end";
  telDx?: number;
  inhDx?: number;
  corDx?: number;
}

function ShiftScale({
  id,
  base,
  telemetry,
  inherited,
  corrected,
  telemetryText,
  inheritedText,
  correctedText,
  showChance = false,
  showChanceLabel = false,
  signalCollapse = false,
  inhAnchor = "middle",
  corAnchor = "middle",
  telAnchor = "middle",
  telDx = 0,
  inhDx = 0,
  corDx = 0,
}: ShiftRowProps) {
  const collapseColor = signalCollapse ? "var(--color-signal)" : "var(--color-ink)";
  const collapseArrow = signalCollapse ? "var(--color-signal)" : "var(--color-ink-2)";

  return (
    <svg width="100%" height={H} overflow="visible" className="block">
      <defs>
        <OpenArrow id={`mc-arr-col-${id}`} color={collapseArrow} gap={4} />
        <OpenArrow id={`mc-arr-rec-${id}`} color="var(--color-muted)" gap={4} />
      </defs>

      {/* Main 0–1 axis */}
      <line
        x1="0"
        x2="100%"
        y1={Y_AXIS}
        y2={Y_AXIS}
        stroke="var(--color-line-strong)"
        pathLength={1}
        className="wk-draw"
        style={delay(base)}
      />
      <g className="wk-fade" style={delay(base + 180)}>
        {TICKS.map((t) => (
          <line key={t} x1={x(t)} x2={x(t)} y1={Y_AXIS} y2={Y_AXIS + 4} stroke="var(--color-line-strong)" />
        ))}
      </g>

      {/* Chance reference line (Panel A AUROC only) */}
      {showChance && (
        <g className="wk-fade" style={delay(base + 220)}>
          <line
            x1={x(0.5)}
            x2={x(0.5)}
            y1={Y_TOP_LABEL + 4}
            y2={Y_AXIS + 6}
            stroke="var(--color-line-strong)"
            strokeDasharray="3 3"
          />
          {showChanceLabel && (
            <Label x={x(0.5)} y={Y_TOP_LABEL} textAnchor="end" dx={-6} tone="faint">
              chance 0.50
            </Label>
          )}
        </g>
      )}

      {/* Telemetry only (open diamond above axis) */}
      <g className="wk-fade" style={delay(base + 280)}>
        <use
          href="#mc-diamond"
          x={x(telemetry)}
          y={Y_TOP_MARK}
          fill="var(--color-paper)"
          stroke="var(--color-ink-2)"
          strokeWidth="1.25"
        />
        <Label x={x(telemetry)} y={Y_TOP_LABEL} dx={telDx} textAnchor={telAnchor} tone="muted" caps={false} halo>
          {telemetryText}
        </Label>
      </g>

      {/* Shift arrow: telemetry only → inherited archive */}
      <line
        x1={x(telemetry)}
        y1={Y_TOP_MARK + 6}
        x2={x(inherited)}
        y2={Y_AXIS - 5}
        stroke={collapseArrow}
        strokeWidth={signalCollapse ? 1.25 : 1}
        strokeDasharray={signalCollapse ? undefined : "3 2"}
        markerEnd={`url(#mc-arr-col-${id})`}
        className="wk-fade"
        style={delay(base + 460)}
      />

      {/* Recovery arrow: inherited archive → audited archive */}
      <line
        x1={x(inherited)}
        y1={Y_AXIS}
        x2={x(corrected)}
        y2={Y_AXIS}
        stroke="var(--color-muted)"
        strokeDasharray="3 2"
        markerEnd={`url(#mc-arr-rec-${id})`}
        className="wk-fade"
        style={delay(base + 660)}
      />

      {/* Inherited marker (solid dot) */}
      <use
        href="#mc-dot"
        x={x(inherited)}
        y={Y_AXIS}
        fill={collapseColor}
        className="wk-drop"
        style={delay(base + 540)}
      />

      {/* Audited marker (hollow ring) */}
      <use
        href="#mc-ring"
        x={x(corrected)}
        y={Y_AXIS}
        fill="var(--color-paper)"
        stroke="var(--color-ink)"
        strokeWidth="1.5"
        className="wk-drop"
        style={delay(base + 740)}
      />

      {/* Inherited & audited values below axis */}
      <g className="wk-fade" style={delay(base + 760)}>
        <Label
          x={x(inherited)}
          dx={inhDx}
          y={Y_BOT_LABEL}
          textAnchor={inhAnchor}
          tone={signalCollapse ? "signal" : "ink"}
          caps={false}
          halo
        >
          {inheritedText}
        </Label>
        <Label x={x(corrected)} dx={corDx} y={Y_BOT_LABEL} textAnchor={corAnchor} tone="ink-2" caps={false} halo>
          {correctedText}
        </Label>
      </g>
    </svg>
  );
}

export function MemoryCollapse() {
  const [luna, terra] = ARCHIVE_SHIFTS;

  return (
    <Drawn className="wk mc" role="img" aria-labelledby="mc-title mc-desc">
      <span id="mc-title" className="sr-only">
        Six-fleet archive study: discrimination AUROC and error rate on auto-executed tickets across archive conditions.
      </span>
      <span id="mc-desc" className="sr-only">
        {description}
      </span>

      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <path id="mc-diamond" d="M0 -4L4 0L0 4L-4 0Z" />
          <circle id="mc-dot" r="3.75" />
          <circle id="mc-ring" r="3.75" />
        </defs>
      </svg>

      {/* Legend */}
      <div
        aria-hidden="true"
        className="wk-fade flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted"
      >
        <span className="inline-flex items-center gap-2">
          <svg width="10" height="10" viewBox="-5 -5 10 10" className="shrink-0">
            <path d="M0 -4L4 0L0 4L-4 0Z" fill="none" stroke="var(--color-ink-2)" strokeWidth="1.25" />
          </svg>
          Telemetry only
        </span>
        <span className="inline-flex items-center gap-2">
          <svg width="10" height="10" viewBox="-5 -5 10 10" className="shrink-0">
            <circle r="3.5" fill="var(--color-ink)" />
          </svg>
          Inherited archive
        </span>
        <span className="inline-flex items-center gap-2">
          <svg width="10" height="10" viewBox="-5 -5 10 10" className="shrink-0">
            <circle r="3.5" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.5" />
          </svg>
          Audited archive
        </span>
      </div>

      {/* ── Panel A: Discrimination (AUROC) ── */}
      <div aria-hidden="true" className="mt-8">
        <p className="wk-fade border-b rule pb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink">
          Panel A — Discrimination (AUROC · higher is better)
        </p>

        <div className="mt-4 grid gap-y-5 md:grid-cols-[14.5rem_minmax(0,1fr)] md:gap-x-6 md:gap-y-3">
          <div className="wk-fade md:pt-5" style={delay(40)}>
            <p className="text-[13px] leading-snug text-ink">{luna.label}</p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
              mean confidence 72% → 90% (+17.7 pp)
            </p>
          </div>
          <div className="-mt-2 px-3 md:mt-0">
            <ShiftScale
              id="auroc-luna"
              base={40}
              telemetry={luna.auroc.telemetry}
              inherited={luna.auroc.inherited}
              corrected={luna.auroc.corrected}
              telemetryText="0.56"
              inheritedText="0.15"
              correctedText="0.69"
              showChance
              showChanceLabel
              signalCollapse
              telAnchor="start"
              telDx={6}
              inhAnchor="middle"
              corAnchor="middle"
            />
          </div>

          <div className="wk-fade md:pt-5" style={delay(160)}>
            <p className="text-[13px] leading-snug text-ink">{terra.label}</p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
              mean confidence 80% → 87% (+7.4 pp)
            </p>
          </div>
          <div className="-mt-2 px-3 md:mt-0">
            <ShiftScale
              id="auroc-terra"
              base={160}
              telemetry={terra.auroc.telemetry}
              inherited={terra.auroc.inherited}
              corrected={terra.auroc.corrected}
              telemetryText="0.41"
              inheritedText="0.44"
              correctedText="0.59"
              showChance
              telAnchor="end"
              inhAnchor="end"
              corAnchor="start"
            />
          </div>
        </div>
      </div>

      {/* ── Panel B: Error rate on auto-executed tickets ── */}
      <div aria-hidden="true" className="mt-10">
        <p className="wk-fade border-b rule pb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink" style={delay(240)}>
          Panel B — Error rate on auto-executed tickets at 0.85 confidence (lower is better)
        </p>

        <div className="mt-4 grid gap-y-5 md:grid-cols-[14.5rem_minmax(0,1fr)] md:gap-x-6 md:gap-y-3">
          <div className="wk-fade md:pt-5" style={delay(280)}>
            <p className="text-[13px] leading-snug text-ink">{luna.label}</p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
              auto-executed: 2 → 14 → 7 of 18
            </p>
          </div>
          <div className="-mt-2 px-3 md:mt-0">
            <ShiftScale
              id="err-luna"
              base={280}
              telemetry={luna.l3Err.telemetry}
              inherited={luna.l3Err.inherited}
              corrected={luna.l3Err.corrected}
              telemetryText="0% (0/2)"
              inheritedText="64% (9/14)"
              correctedText="29% (2/7)"
              telAnchor="start"
              inhAnchor="middle"
              corAnchor="middle"
            />
          </div>

          <div className="wk-fade md:pt-5" style={delay(380)}>
            <p className="text-[13px] leading-snug text-ink">{terra.label}</p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
              auto-executed: 5 → 14 → 11 of 18
            </p>
          </div>
          <div className="-mt-2 px-3 md:mt-0">
            <ShiftScale
              id="err-terra"
              base={380}
              telemetry={terra.l3Err.telemetry}
              inherited={terra.l3Err.inherited}
              corrected={terra.l3Err.corrected}
              telemetryText="60% (3/5)"
              inheritedText="57% (8/14)"
              correctedText="55% (6/11)"
              telAnchor="middle"
              inhAnchor="start"
              inhDx={6}
              corAnchor="end"
              corDx={-6}
            />
          </div>
        </div>
      </div>

      {/* Shared 0–1 tick axis footer */}
      <div aria-hidden="true" className="mt-3 grid md:grid-cols-[14.5rem_minmax(0,1fr)] md:gap-x-6">
        <div className="px-3 md:col-start-2">
          <svg width="100%" height="26" overflow="visible" className="block">
            <g className="wk-fade" style={delay(480)}>
              <line x1="0" x2="100%" y1="2" y2="2" stroke="var(--color-line)" />
              {TICKS.map((t) => (
                <g key={t}>
                  <line x1={x(t)} x2={x(t)} y1="2" y2="6" stroke="var(--color-line-strong)" />
                  <Label x={x(t)} y="20" textAnchor="middle" caps={false}>
                    {t === 0 ? "0" : t === 1 ? "1" : t.toFixed(2)}
                  </Label>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </div>
    </Drawn>
  );
}
