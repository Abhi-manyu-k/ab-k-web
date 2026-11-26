import { Drawn } from "@/components/work/Drawn";
import { Label, OpenArrow, delay } from "@/components/work/svg";

/*
 * The Autonomy Dividend fig. 2: three inputs of the agent error model as assumed and as measured on fleet-lab v2
 * with the brief (autonomy-dividend docs/CALIBRATION.md, results table). One 0–1 scale per row; each row is an
 * SVG with percentage x positions, so its labels keep their size at any width.
 *
 * Entrance (work.css, `.wk`), rows 120ms apart: the scale draws, the assumption fades in, the dashed arrow, then
 * the measurement. Row 2's arrow and measured range are the figure's one signal mark.
 */

type Row = {
  label: string;
  sub: string;
  assumed: number;
  assumedText: string;
  /** Planning range of the assumption, shown as a faint dashed bar. */
  range?: [number, number];
  measured: [number, number];
  measuredText: string;
  detail: string;
  chance?: boolean;
  signal?: boolean;
  /** Right-align the measured labels on the end of the range (it sits near 1). */
  alignEnd?: boolean;
};

const ROWS: Row[] = [
  {
    label: "Accuracy on the hardest faults",
    sub: "subtle tier",
    assumed: 0.75,
    assumedText: "assumed 0.75",
    measured: [0.56, 0.56],
    measuredText: "measured 0.56",
    detail: "both models",
  },
  {
    label: "Confidence separates right from wrong",
    sub: "AUROC",
    assumed: 0.89,
    assumedText: "assumed 0.89",
    measured: [0.56, 0.64],
    measuredText: "measured 0.56–0.64",
    detail: "Sonnet 0.56 · Haiku 0.64",
    chance: true,
    signal: true,
  },
  {
    label: "Errors that are misses",
    sub: "share of wrong answers",
    assumed: 0.5,
    assumedText: "assumed 0.5 · range 0.2–0.8",
    range: [0.2, 0.8],
    measured: [0.8, 0.98],
    measuredText: "measured 0.80–0.98",
    detail: "Haiku 0.80 · Sonnet 0.98",
    alignEnd: true,
  },
];

const TICKS = [0, 0.25, 0.5, 0.75, 1];
const x = (v: number) => `${v * 100}%`;

// Row geometry (px)
const H = 84;
const Y_ASSUMED_LABEL = 12;
const Y_ASSUMED = 24;
const Y_AXIS = 48;
const Y_MEASURED_LABEL = 66;
const Y_DETAIL = 78;

const description =
  "Each input on a scale from 0 to 1, as first assumed and as measured on fleet-lab benchmark v2 with the brief. " +
  "Accuracy on the hardest faults, subtle tier: assumed 0.75, measured 0.56 for both models. " +
  "Confidence separating right from wrong answers, AUROC: assumed 0.89, measured 0.56 for Sonnet and 0.64 for Haiku, " +
  "barely above chance at 0.5. Errors that are misses, as a share of wrong answers: assumed 0.5 with a planning range " +
  "of 0.2 to 0.8, measured 0.80 for Haiku and 0.98 for Sonnet.";

function Scale({ row, r }: { row: Row; r: number }) {
  const base = r * 120;
  const [lo, hi] = row.measured;
  const single = lo === hi;
  const mid = (lo + hi) / 2;
  const ink = row.signal ? "var(--color-signal)" : "var(--color-ink)";
  const arrow = row.signal ? "var(--color-signal)" : "var(--color-ink-2)";
  const anchor = row.alignEnd ? "end" : "middle";
  const labelX = row.alignEnd ? x(hi) : x(mid);

  return (
    <svg width="100%" height={H} overflow="visible" className="block">
      <defs>
        <OpenArrow id={`cs-arrow-${r}`} color={arrow} />
      </defs>

      {/* Scale */}
      <line x1="0" x2="100%" y1={Y_AXIS} y2={Y_AXIS} stroke="var(--color-line-strong)" pathLength={1} className="wk-draw" style={delay(base)} />
      <g className="wk-fade" style={delay(base + 200)}>
        {TICKS.map((t) => (
          <line key={t} x1={x(t)} x2={x(t)} y1={Y_AXIS} y2={Y_AXIS + 4} stroke="var(--color-line-strong)" />
        ))}
      </g>

      {row.chance && (
        <g className="wk-fade" style={delay(base + 260)}>
          <line x1={x(0.5)} x2={x(0.5)} y1={Y_ASSUMED_LABEL + 4} y2={Y_AXIS + 4} stroke="var(--color-line-strong)" />
          <Label x={x(0.5)} y={Y_ASSUMED_LABEL} textAnchor="middle" tone="faint">
            chance
          </Label>
        </g>
      )}

      {/* Assumed */}
      <g className="wk-fade" style={delay(base + 300)}>
        {row.range && (
          <line
            x1={x(row.range[0])}
            x2={x(row.range[1])}
            y1={Y_ASSUMED}
            y2={Y_ASSUMED}
            stroke="var(--color-line-strong)"
            strokeDasharray="3 3"
          />
        )}
        <use href="#cs-diamond" x={x(row.assumed)} y={Y_ASSUMED} fill="none" stroke="var(--color-ink-2)" strokeWidth="1.25" />
        <Label x={x(row.assumed)} y={Y_ASSUMED_LABEL} textAnchor="middle">
          {row.assumedText}
        </Label>
      </g>

      {/* Assumed → measured */}
      <line
        x1={x(row.assumed)}
        y1={Y_ASSUMED + 7}
        x2={x(mid)}
        y2={Y_AXIS - (single ? 7 : 5)}
        stroke={arrow}
        strokeDasharray="3 2"
        markerEnd={`url(#cs-arrow-${r})`}
        className="wk-fade"
        style={delay(base + 520)}
      />

      {/* Measured */}
      {single ? (
        <use href="#cs-dot" x={x(lo)} y={Y_AXIS} fill={ink} className="wk-drop" style={delay(base + 600)} />
      ) : (
        <g className="wk-fade" style={delay(base + 600)}>
          <line x1={x(lo)} x2={x(hi)} y1={Y_AXIS} y2={Y_AXIS} stroke={ink} strokeWidth="3" />
          <line x1={x(lo)} x2={x(lo)} y1={Y_AXIS - 5} y2={Y_AXIS + 5} stroke={ink} strokeWidth="1.5" />
          <line x1={x(hi)} x2={x(hi)} y1={Y_AXIS - 5} y2={Y_AXIS + 5} stroke={ink} strokeWidth="1.5" />
        </g>
      )}
      <g className="wk-fade" style={delay(base + 640)}>
        <Label x={labelX} y={Y_MEASURED_LABEL} textAnchor={anchor} tone="ink-2">
          {row.measuredText}
        </Label>
        <Label x={labelX} y={Y_DETAIL} textAnchor={anchor}>
          {row.detail}
        </Label>
      </g>
    </svg>
  );
}

export function CalibrationShift() {
  return (
    <Drawn className="wk cs" role="img" aria-labelledby="cs-title cs-desc">
      <span id="cs-title" className="sr-only">
        Three inputs of the agent error model, as assumed and as measured on fleet-lab.
      </span>
      <span id="cs-desc" className="sr-only">
        {description}
      </span>

      {/* Shared shapes for every row */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <path id="cs-diamond" d="M0 -4L4 0L0 4L-4 0Z" />
          <circle id="cs-dot" r="3.5" />
        </defs>
      </svg>

      <div aria-hidden="true" className="grid gap-y-6 md:grid-cols-[13.75rem_minmax(0,1fr)] md:gap-x-6 md:gap-y-4">
        {ROWS.map((row, r) => (
          <div key={row.label} className="contents">
            <div className="wk-fade md:pt-5" style={delay(r * 120)}>
              <p className="text-[13px] leading-snug text-ink">{row.label}</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">{row.sub}</p>
            </div>
            <div className="-mt-3 px-3 md:mt-0">
              <Scale row={row} r={r} />
            </div>
          </div>
        ))}

        {/* Tick numbers, once, under the last row */}
        <div className="-mt-3 px-3 md:col-start-2 md:-mt-1">
          <svg width="100%" height="24" overflow="visible" className="block">
            <g className="wk-fade" style={delay(420)}>
              <line x1="0" x2="100%" y1="2" y2="2" stroke="var(--color-line)" />
              {TICKS.map((t) => (
                <g key={t}>
                  <line x1={x(t)} x2={x(t)} y1="2" y2="6" stroke="var(--color-line-strong)" />
                  <Label x={x(t)} y="18" textAnchor="middle" caps={false}>
                    {t === 0 ? "0" : t === 1 ? "1" : String(t)}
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
