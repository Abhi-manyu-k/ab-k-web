import { Drawn } from "@/components/work/Drawn";
import { Label, OpenArrow, delay } from "@/components/work/svg";

/*
 * fleet-lab fig. 2: pass rate on 100 held-out cases with 95 % case-bootstrap intervals, with and without a one-page
 * brief (fleet-lab BENCHMARK_V2.md, results table). HTML labels; the plot is an SVG with percentage x positions.
 *
 * Entrance (work.css, `.wk`): grid and axis, the baseline, then each interval draws and its point drops in
 * (rows 60ms apart), then the two arrows. The Haiku arrow and its label are the figure's one signal mark.
 */

type Kind = "rule" | "open" | "solid";
type Point = { sub?: string; kind: Kind; v: number; lo: number; hi: number; text: string };
type Group = { label: string; rows: Point[]; delta?: string; signal?: boolean };

const GROUPS: Group[] = [
  { label: "Rule baseline", rows: [{ kind: "rule", v: 62, lo: 52, hi: 71, text: "62 %" }] },
  {
    label: "Claude Haiku 5.5",
    rows: [
      { sub: "no brief", kind: "open", v: 58, lo: 48, hi: 68, text: "58 %" },
      { sub: "with brief", kind: "solid", v: 80.5, lo: 73.5, hi: 87, text: "80.5 %" },
    ],
    delta: "+22.5 pts",
    signal: true,
  },
  {
    label: "Claude Sonnet 5.5",
    rows: [
      { sub: "no brief", kind: "open", v: 65, lo: 56, hi: 74, text: "65 %" },
      { sub: "with brief", kind: "solid", v: 73.5, lo: 65.5, hi: 81, text: "73.5 %" },
    ],
    delta: "+8.5 pts",
  },
];

const X0 = 40;
const X1 = 90;
const TICKS = [40, 50, 60, 70, 80, 90];
const BASELINE = 62;
const x = (v: number) => `${((v - X0) / (X1 - X0)) * 100}%`;

// Vertical layout (px): a band for the baseline label, then the groups.
const TOP = 30;
const SINGLE = 34; // a one-row group
const HEAD = 22; // the group label line of a two-row group
const SUB = 34; // sub-row pitch
const GAP = 14;

const layout = (() => {
  let y = TOP;
  let row = 0;
  const groups = GROUPS.map((g) => {
    if (g.rows.length === 1) {
      const c = y + SINGLE / 2;
      y += SINGLE + GAP;
      return { head: c, rows: [{ y: c, i: row++ }] };
    }
    const head = y + HEAD / 2;
    const rows = g.rows.map((_, k) => ({ y: y + HEAD + SUB * k + SUB / 2, i: row++ }));
    y += HEAD + SUB * g.rows.length + GAP;
    return { head, rows };
  });
  return { groups, axis: y - GAP + 8 };
})();

const AXIS = layout.axis;
const H = AXIS + 40;

const INTERVAL = (i: number) => 220 + i * 60;
const POINT = (i: number) => 380 + i * 60;
const ARROWS = 860;

const description =
  "Pass rate in percent, with 95 % intervals. Rule baseline: 62, interval 52 to 71. " +
  "Claude Haiku 5.5: 58 without the brief (48 to 68), 80.5 with it (73.5 to 87), plus 22.5 points. " +
  "Claude Sonnet 5.5: 65 without the brief (56 to 74), 73.5 with it (65.5 to 81), plus 8.5 points. " +
  "Without the brief neither model beats the rule baseline.";

function Mark({ kind, v, y }: { kind: Kind; v: number; y: number }) {
  if (kind === "rule") return <use href="#be-square" x={x(v)} y={y} fill="var(--color-ink-2)" />;
  if (kind === "open")
    return <use href="#be-dot" x={x(v)} y={y} fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.25" />;
  return <use href="#be-dot" x={x(v)} y={y} fill="var(--color-ink)" />;
}

export function BriefEffect() {
  return (
    <Drawn className="wk be" role="img" aria-labelledby="be-title be-desc">
      <span id="be-title" className="sr-only">
        What a one-page brief does to the pass rate of two diagnosis agents, against a rule baseline.
      </span>
      <span id="be-desc" className="sr-only">
        {description}
      </span>

      {/* Legend */}
      <div
        aria-hidden="true"
        className="wk-fade flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted"
      >
        <span className="inline-flex items-center gap-2">
          <svg width="9" height="9" viewBox="-4.5 -4.5 9 9" className="shrink-0">
            <circle r="3.5" fill="none" stroke="var(--color-ink)" strokeWidth="1.25" />
          </svg>
          No brief
        </span>
        <span className="inline-flex items-center gap-2">
          <svg width="9" height="9" viewBox="-4.5 -4.5 9 9" className="shrink-0">
            <circle r="3.5" fill="var(--color-ink)" />
          </svg>
          With one-page brief
        </span>
        <span className="inline-flex items-center gap-2">
          <svg width="22" height="8" viewBox="0 0 22 8" className="shrink-0">
            <path d="M1 1V7M1 4H21M21 1V7" fill="none" stroke="var(--color-ink-2)" />
          </svg>
          95 % interval
        </span>
      </div>

      <div aria-hidden="true" className="mt-6 grid grid-cols-[6.5rem_minmax(0,1fr)] sm:grid-cols-[9.5rem_minmax(0,1fr)]">
        {/* Group and sub-row labels. A long group label may run on over the plot's empty first line. */}
        <div className="relative font-mono leading-none tracking-[0.08em]" style={{ height: H }}>
          {GROUPS.map((g, gi) => {
            const pos = layout.groups[gi];
            return (
              <div key={g.label}>
                <p
                  className="wk-fade absolute left-0 z-10 -translate-y-1/2 whitespace-nowrap bg-paper pr-1.5 text-[11px] uppercase text-ink"
                  style={{ top: pos.head, ...delay(pos.rows[0].i * 60) }}
                >
                  {g.label}
                </p>
                {g.rows.map(
                  (r, k) =>
                    r.sub && (
                      <p
                        key={r.sub}
                        className="wk-fade absolute left-0 -translate-y-1/2 pl-3 text-[9px] uppercase text-muted"
                        style={{ top: pos.rows[k].y, ...delay(pos.rows[k].i * 60) }}
                      >
                        {r.sub}
                      </p>
                    ),
                )}
              </div>
            );
          })}
        </div>

        {/* Plot */}
        <div className="px-3">
          <svg width="100%" height={H} overflow="visible" className="block">
            <defs>
              <circle id="be-dot" r="3.5" />
              <rect id="be-square" x="-3.5" y="-3.5" width="7" height="7" />
              <OpenArrow id="be-arrow-signal" color="var(--color-signal)" gap={4} />
              <OpenArrow id="be-arrow-ink" color="var(--color-ink-2)" gap={4} />
            </defs>

            {TICKS.map((t, k) => (
              <line
                key={t}
                x1={x(t)}
                x2={x(t)}
                y1={TOP - 4}
                y2={AXIS}
                stroke={t === X0 ? "var(--color-line-strong)" : "var(--color-line)"}
                className="wk-fade"
                style={delay(k * 30)}
              />
            ))}

            <line x1="0" x2="100%" y1={AXIS} y2={AXIS} stroke="var(--color-line-strong)" pathLength={1} className="wk-draw" />
            {TICKS.map((t, k) => (
              <g key={t} className="wk-fade" style={delay(120 + k * 60)}>
                <line x1={x(t)} x2={x(t)} y1={AXIS} y2={AXIS + 4} stroke="var(--color-line-strong)" />
                <Label x={x(t)} y={AXIS + 16} textAnchor="middle" caps={false}>
                  {t}
                </Label>
              </g>
            ))}
            <Label x="100%" y={AXIS + 32} textAnchor="end" fadeAt={500}>
              Pass rate · %
            </Label>

            {/* Rule baseline through all rows */}
            <g className="wk-fade" style={delay(160)}>
              <line
                x1={x(BASELINE)}
                x2={x(BASELINE)}
                y1={TOP - 8}
                y2={AXIS}
                stroke="var(--color-line-strong)"
                strokeDasharray="3 3"
              />
              <Label x={x(BASELINE)} y={TOP - 14} textAnchor="middle">
                Rule baseline 62 %
              </Label>
            </g>

            {/* No brief → with brief, under the points */}
            {GROUPS.map((g, gi) => {
              if (!g.delta) return null;
              const [a, b] = g.rows;
              const [ya, yb] = layout.groups[gi].rows.map((r) => r.y);
              const color = g.signal ? "var(--color-signal)" : "var(--color-ink-2)";
              return (
                <g key={g.label} className="wk-fade" style={delay(ARROWS + gi * 60)}>
                  <line
                    x1={x(a.v)}
                    y1={ya}
                    x2={x(b.v)}
                    y2={yb}
                    stroke={color}
                    markerEnd={`url(#${g.signal ? "be-arrow-signal" : "be-arrow-ink"})`}
                  />
                  <Label
                    x={x((a.v + b.v) / 2)}
                    dx="-8"
                    y={(ya + yb) / 2 + 9}
                    textAnchor="end"
                    size={10}
                    tone={g.signal ? "signal" : "ink-2"}
                    halo
                  >
                    {g.delta}
                  </Label>
                </g>
              );
            })}

            {/* Intervals, points, values */}
            {GROUPS.flatMap((g, gi) =>
              g.rows.map((r, k) => {
                const { y, i } = layout.groups[gi].rows[k];
                return (
                  <g key={`${g.label}-${k}`}>
                    <line x1={x(r.lo)} x2={x(r.hi)} y1={y} y2={y} stroke="var(--color-ink-2)" className="wk-grow-x" style={delay(INTERVAL(i))} />
                    <g className="wk-fade" style={delay(INTERVAL(i) + 200)}>
                      <line x1={x(r.lo)} x2={x(r.lo)} y1={y - 3} y2={y + 3} stroke="var(--color-ink-2)" />
                      <line x1={x(r.hi)} x2={x(r.hi)} y1={y - 3} y2={y + 3} stroke="var(--color-ink-2)" />
                    </g>
                    <g className="wk-drop" style={delay(POINT(i))}>
                      <Mark kind={r.kind} v={r.v} y={y} />
                    </g>
                    <Label x={x(r.v)} dx="6" y={y - 6} size={10} tone="ink-2" caps={false} halo fadeAt={POINT(i) + 120}>
                      {r.text}
                    </Label>
                  </g>
                );
              }),
            )}
          </svg>
        </div>
      </div>
    </Drawn>
  );
}
