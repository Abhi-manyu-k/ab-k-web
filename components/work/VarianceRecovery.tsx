import { Drawn } from "@/components/work/Drawn";
import { Label, delay } from "@/components/work/svg";

/*
 * fleet-lab fig. 1: planted and recovered standard deviation of PL wavelength at each level of the fleet
 * (fleet-lab README §2, PL wavelength column). Labels are HTML; the plot is an SVG whose x positions are
 * percentages, so nothing is scaled and every label keeps its size at any width.
 *
 * Entrance (work.css, `.wk`): grid and axis, then each bar draws from 0 and its planted diamond fades in
 * (rows 60ms apart), then the Site row's signal bracket.
 */

const LEVELS = [
  { label: "Site", n: "6", planted: 0.3, recovered: 0.003, p: "0.30", r: "0.003" },
  { label: "Tool", n: "24", planted: 0.4, recovered: 0.497, p: "0.40", r: "0.497" },
  { label: "Chamber", n: "72", planted: 0.5, recovered: 0.454, p: "0.50", r: "0.454" },
  { label: "Run", n: "2,880", planted: 0.6, recovered: 0.602, p: "0.60", r: "0.602" },
  { label: "Pocket", n: "432", planted: 0.35, recovered: 0.344, p: "0.35", r: "0.344" },
  { label: "Wafer", n: "17,280", planted: 0.25, recovered: 0.248, p: "0.25", r: "0.248" },
  { label: "Within wafer", n: "155,520", planted: 0.2, recovered: 0.2, p: "0.20", r: "0.200" },
] as const;

const MAX = 0.7;
const TICKS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
const TICK_LABELS = [0, 0.2, 0.4, 0.6];
const x = (v: number) => `${(v / MAX) * 100}%`;

const BAND = 20; // room above the first row for the Site note
const ROW = 48;
const cy = (i: number) => BAND + i * ROW + ROW / 2;
const AXIS = BAND + LEVELS.length * ROW;
const H = AXIS + 40;

const BAR = (i: number) => 150 + i * 60; // bar draw start
const DIAMOND = (i: number) => 420 + i * 60;

const SITE_BRACKET_Y = cy(0) - 12;

const description =
  "Standard deviation in nanometres, planted, then recovered by the staged REML fit. " +
  LEVELS.map((l) => `${l.label}, ${l.n} levels: ${l.p} planted, ${l.r} recovered.`).join(" ") +
  " Six sites cannot pin the site component down.";

export function VarianceRecovery() {
  return (
    <Drawn className="wk vr" role="img" aria-labelledby="vr-title vr-desc">
      <span id="vr-title" className="sr-only">
        Planted and recovered standard deviation of photoluminescence wavelength at each level of the fleet.
      </span>
      <span id="vr-desc" className="sr-only">
        {description}
      </span>

      {/* Legend */}
      <div
        aria-hidden="true"
        className="wk-fade flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted"
      >
        <span className="inline-flex items-center gap-2">
          <svg width="10" height="10" viewBox="-5 -5 10 10" className="shrink-0">
            <path d="M0 -4L4 0L0 4L-4 0Z" fill="none" stroke="var(--color-ink-2)" strokeWidth="1.25" />
          </svg>
          Planted
        </span>
        <span className="inline-flex items-center gap-2">
          <svg width="20" height="8" viewBox="0 0 20 8" className="shrink-0">
            <line x1="0" y1="4" x2="18" y2="4" stroke="var(--color-ink)" strokeWidth="2" />
            <line x1="18" y1="1" x2="18" y2="7" stroke="var(--color-ink)" strokeWidth="1.5" />
          </svg>
          Recovered (REML)
        </span>
      </div>

      <div aria-hidden="true" className="mt-6 grid grid-cols-[6.5rem_minmax(0,1fr)] sm:grid-cols-[8.5rem_minmax(0,1fr)_7.5rem]">
        {/* Level labels */}
        <div className="relative" style={{ height: H }}>
          {LEVELS.map((l, i) => (
            <div
              key={l.label}
              className="wk-fade absolute inset-x-0 -translate-y-1/2 font-mono leading-tight tracking-[0.08em]"
              style={{ top: cy(i), ...delay(i * 60) }}
            >
              <p className="text-[11px] uppercase text-ink">{l.label}</p>
              <p className="mt-0.5 text-[9px] text-faint">n = {l.n}</p>
              <p className="mt-0.5 text-[10px] tracking-[0.02em] text-ink-2 sm:hidden">
                {l.p} <span className="text-faint">→</span> {l.r}
              </p>
            </div>
          ))}
        </div>

        {/* Plot */}
        <div className="px-3">
          <svg width="100%" height={H} overflow="visible" className="block">
            <defs>
              <path id="vr-diamond" d="M0 -4L4 0L0 4L-4 0Z" />
            </defs>

            {TICKS.map((t, k) => (
              <line
                key={t}
                x1={x(t)}
                x2={x(t)}
                y1={BAND - 4}
                y2={AXIS}
                stroke={t === 0 ? "var(--color-line-strong)" : "var(--color-line)"}
                className="wk-fade"
                style={delay(k * 30)}
              />
            ))}

            <line x1="0" x2="100%" y1={AXIS} y2={AXIS} stroke="var(--color-line-strong)" pathLength={1} className="wk-draw" />
            {TICKS.map((t, k) => (
              <line
                key={t}
                x1={x(t)}
                x2={x(t)}
                y1={AXIS}
                y2={AXIS + 4}
                stroke="var(--color-line-strong)"
                className="wk-fade"
                style={delay(120 + k * 50)}
              />
            ))}
            {TICK_LABELS.map((t) => (
              <Label key={t} x={x(t)} y={AXIS + 16} textAnchor="middle" caps={false} fadeAt={200 + t * 600}>
                {t === 0 ? "0" : t.toFixed(1)}
              </Label>
            ))}
            <Label x="100%" y={AXIS + 32} textAnchor="end" fadeAt={500}>
              Standard deviation · <tspan className="normal-case">nm</tspan>
            </Label>

            {LEVELS.map((l, i) => {
              const y = cy(i);
              return (
                <g key={l.label}>
                  <line
                    x1="0"
                    x2={x(l.recovered)}
                    y1={y}
                    y2={y}
                    stroke="var(--color-ink)"
                    strokeWidth="2"
                    className="wk-grow-x"
                    style={delay(BAR(i))}
                  />
                  <line
                    x1={x(l.recovered)}
                    x2={x(l.recovered)}
                    y1={y - 3}
                    y2={y + 3}
                    stroke="var(--color-ink)"
                    strokeWidth="1.5"
                    className="wk-fade"
                    style={delay(BAR(i) + 300)}
                  />
                  <use
                    href="#vr-diamond"
                    x={x(l.planted)}
                    y={y}
                    fill="none"
                    stroke="var(--color-ink-2)"
                    strokeWidth="1.25"
                    className="wk-fade"
                    style={delay(DIAMOND(i))}
                  />
                </g>
              );
            })}

            {/* Site: six levels cannot pin the component down. The figure's one signal mark. */}
            <g className="wk-fade" style={delay(920)}>
              <line
                x1={x(0.003)}
                x2={x(0.3)}
                y1={SITE_BRACKET_Y}
                y2={SITE_BRACKET_Y}
                stroke="var(--color-signal)"
              />
              <line x1={x(0.003)} x2={x(0.003)} y1={SITE_BRACKET_Y - 3} y2={SITE_BRACKET_Y + 3} stroke="var(--color-signal)" />
              <line x1={x(0.3)} x2={x(0.3)} y1={SITE_BRACKET_Y - 3} y2={SITE_BRACKET_Y + 3} stroke="var(--color-signal)" />
              <Label x={x(0.003)} dx="6" y={SITE_BRACKET_Y - 6} tone="signal" halo>
                6 sites cannot pin this down
              </Label>
            </g>
          </svg>
        </div>

        {/* Planted → recovered */}
        <div className="relative hidden sm:block" style={{ height: H }}>
          {LEVELS.map((l, i) => (
            <p
              key={l.label}
              className="wk-fade absolute left-3 -translate-y-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.02em] text-ink-2"
              style={{ top: cy(i), ...delay(DIAMOND(i)) }}
            >
              {l.p} <span className="text-faint">→</span> {l.r}
            </p>
          ))}
        </div>
      </div>
    </Drawn>
  );
}
