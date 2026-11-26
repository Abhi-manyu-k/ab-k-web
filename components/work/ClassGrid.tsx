"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Drawn } from "@/components/work/Drawn";
import { delay } from "@/components/work/svg";
import { cn } from "@/lib/utils";

/*
 * The Autonomy Dividend fig. 1: nine action classes against the five levels (autonomy-dividend docs/WORLD.md
 * §4.1–4.2, configs/profiles.yaml). Cells above a class's cap are hatched; the selected profile sets one level per
 * class, drawn as a marker per row joined by a trace. A marker above its cap is signal (only the uncapped profile).
 *
 * Entrance (work.css, `.wk`): row rules draw, the hatch fades in, the markers drop in row by row, then the trace.
 * Switching profiles moves the markers sideways (360ms) and fades the new trace in; reduced motion jumps.
 */

export type ProfileId = "U0" | "U1" | "U2" | "RT" | "U3c" | "U4c" | "U4x";

const LEVELS = [
  { id: "L0", name: "Informs" },
  { id: "L1", name: "Recommends" },
  { id: "L2", name: "With approval" },
  { id: "L3", name: "Within policy" },
  { id: "L4", name: "Acts & reports" },
] as const;

const CLASSES = [
  { id: "AC1", label: "Read & export data", cap: 4 },
  { id: "AC2", label: "Run a diagnostic test", cap: 4 },
  { id: "AC3", label: "Adjust a calibration", cap: 4 },
  { id: "AC4", label: "Change a recipe", cap: 2 },
  { id: "AC5", label: "Recover remotely", cap: 3 },
  { id: "AC6", label: "Order a part", cap: 4 },
  { id: "AC7", label: "Dispatch an engineer", cap: 4 },
  { id: "AC8", label: "Order hands-on work", cap: 2 },
  { id: "AC9", label: "Release to production", cap: 2 },
] as const;

const PROFILES: { id: ProfileId; name: string; levels: readonly number[]; text: string }[] = [
  { id: "U0", name: "Informs", levels: [0, 0, 0, 0, 0, 0, 0, 0, 0], text: "The agent answers questions. People do the rest." },
  { id: "U1", name: "Recommends", levels: [1, 1, 1, 1, 1, 1, 1, 1, 1], text: "The agent diagnoses and recommends. People act." },
  { id: "U2", name: "With approval", levels: [2, 2, 2, 2, 2, 2, 2, 2, 2], text: "Every action waits for a named approver." },
  {
    id: "RT",
    name: "Risk-tiered",
    levels: [3, 3, 2, 1, 2, 3, 3, 1, 1],
    text: "Routine classes within policy, calibration and recovery with approval; recipes, hands-on work and release stay with people.",
  },
  { id: "U3c", name: "Policy, capped", levels: [3, 3, 3, 2, 3, 3, 3, 2, 2], text: "Every class within policy, as far as its cap allows." },
  { id: "U4c", name: "Full, capped", levels: [4, 4, 4, 2, 3, 4, 4, 2, 2], text: "Every class as far as its cap allows." },
  { id: "U4x", name: "Uncapped", levels: [4, 4, 4, 4, 4, 4, 4, 4, 4], text: "Counterfactual: every class at L4, caps ignored." },
];

const ROW = 44; // px
const H = CLASSES.length * ROW;
const CELL = 100 / LEVELS.length; // % of the cells area

// The hatched (above-cap) region as one stepped polygon over the cells area, so the hatch runs on unbroken.
const HATCH = (() => {
  const pts = ["100% 0", `100% ${H}px`];
  for (let i = CLASSES.length - 1; i >= 0; i--) {
    const left = `${Math.min(100, (CLASSES[i].cap + 1) * CELL)}%`;
    pts.push(`${left} ${(i + 1) * ROW}px`, `${left} ${i * ROW}px`);
  }
  return `polygon(${pts.join(", ")})`;
})();

const MARK = (i: number) => 360 + i * 50;

export function ClassGrid({ initial = "RT" }: { initial?: ProfileId }) {
  const [id, setId] = useState<ProfileId>(initial);
  // After the first switch the trace fades in afresh each time instead of waiting for the entrance.
  const [switched, setSwitched] = useState(false);
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  const index = Math.max(
    0,
    PROFILES.findIndex((p) => p.id === id),
  );
  const profile = PROFILES[index];

  const select = (i: number) => {
    if (PROFILES[i].id === id) return;
    setId(PROFILES[i].id);
    setSwitched(true);
  };

  // WAI-ARIA radio group: arrows move selection and focus (wrapping), Home and End jump.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = PROFILES.length - 1;
    let next: number;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = i === last ? 0 : i + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = i === 0 ? last : i - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }
    e.preventDefault();
    select(next);
    radios.current[next]?.focus();
  };

  const trace = profile.levels.map((l, i) => `${(l + 0.5) * CELL},${(i + 0.5) * ROW}`).join(" ");

  return (
    <Drawn className="wk cg [--cg-label:7.5rem] sm:[--cg-label:13rem] lg:[--cg-label:15rem]">
      {/* Profile switch */}
      <div role="radiogroup" aria-label="Autonomy profile" className="flex flex-wrap gap-2">
        {PROFILES.map((p, i) => {
          const checked = p.id === id;
          return (
            <button
              key={p.id}
              ref={(node) => {
                radios.current[i] = node;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                "cg-chip inline-flex min-h-9 items-center whitespace-nowrap border px-2.5 font-mono text-[10px] uppercase tracking-[0.08em]",
                checked ? "border-ink bg-ink text-paper" : "border-line-strong text-ink-2 hover:border-ink hover:text-ink",
              )}
            >
              {/* The study's profile codes (U3c, RT…) are internal; visitors get the name alone. */}
              {p.name}
            </button>
          );
        })}
      </div>

      {/* Every description is stacked invisibly in one cell, so the grid below never jumps when the profile changes. */}
      <div className="mt-4 grid max-w-xl text-sm leading-relaxed text-ink-2">
        {PROFILES.map((p) => (
          <p key={p.id} aria-hidden="true" className="invisible col-start-1 row-start-1">
            {p.text}
          </p>
        ))}
        <p aria-live="polite" className="col-start-1 row-start-1">
          {profile.text}
        </p>
      </div>

      {/* The drawing (the table below carries the same data for screen readers) */}
      <div aria-hidden="true" className="mt-8">
        <div className="relative grid grid-cols-[var(--cg-label)_repeat(5,minmax(0,1fr))] items-end pb-2.5">
          <span className="wk-fade font-mono text-[9px] uppercase tracking-[0.08em] text-muted">Action class</span>
          {LEVELS.map((l, k) => (
            <span key={l.id} className="wk-fade px-1 text-center" style={delay(80 + k * 40)}>
              <span className="block font-mono text-[11px] text-ink">{l.id}</span>
              <span className="mt-0.5 hidden font-mono text-[9px] uppercase leading-tight tracking-[0.08em] text-muted sm:block">
                {l.name}
              </span>
            </span>
          ))}
          <span className="wk-grow-x absolute inset-x-0 bottom-0 h-px bg-ink" />
        </div>

        <div className="relative">
          {CLASSES.map((c, i) => (
            <div key={c.id} className="relative grid grid-cols-[var(--cg-label)_minmax(0,1fr)] items-center" style={{ height: ROW }}>
              <p className="wk-fade pr-3 text-[13px] leading-tight text-ink sm:flex sm:items-baseline" style={delay(i * 40)}>
                <span className="mr-1.5 font-mono text-[9px] tracking-[0.08em] text-faint sm:w-9 sm:shrink-0">{c.id}</span>
                {c.label}
              </p>
              <span className="wk-grow-x absolute inset-x-0 bottom-0 h-px bg-line" style={delay(i * 40)} />
            </div>
          ))}

          {/* Cells area: hatch, trace, markers */}
          <div className="absolute inset-y-0 right-0 left-[var(--cg-label)]">
            <div className="cg-hatch wk-fade absolute inset-0" style={{ clipPath: HATCH, ...delay(260) }} />
            <svg
              viewBox={`0 0 100 ${H}`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <polyline
                key={profile.id}
                points={trace}
                fill="none"
                stroke="var(--color-ink-2)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                className={switched ? "cg-trace-in" : "wk-fade"}
                style={switched ? undefined : delay(MARK(CLASSES.length - 1) + 100)}
              />
            </svg>
            {CLASSES.map((c, i) => {
              const level = profile.levels[i];
              const above = level > c.cap;
              return (
                // One cell wide, moved a whole number of its own widths: it never leaves the cells area.
                <div
                  key={c.id}
                  className="cg-pos absolute left-0"
                  style={{ top: i * ROW, height: ROW, width: `${CELL}%`, transform: `translateX(${level * 100}%)` } as CSSProperties}
                >
                  <span
                    className={cn(
                      "cg-mark wk-drop absolute top-1/2 left-1/2 -mt-[4.5px] -ml-[4.5px] h-[9px] w-[9px]",
                      above ? "bg-signal" : "bg-ink",
                    )}
                    style={delay(MARK(i))}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* A table cannot shrink to sr-only's 1px, so the wrapper is the visually hidden box. */}
      <div className="sr-only">
        <table>
          <caption>
            Level of autonomy per action class in the {profile.name} profile ({profile.id})
          </caption>
          <thead>
            <tr>
              <th scope="col">Action class</th>
              <th scope="col">Cap</th>
              <th scope="col">Level</th>
            </tr>
          </thead>
          <tbody>
            {CLASSES.map((c, i) => {
              const level = profile.levels[i];
              return (
                <tr key={c.id}>
                  <th scope="row">
                    {c.id} {c.label}
                  </th>
                  <td>
                    {LEVELS[c.cap].id} {LEVELS[c.cap].name}
                  </td>
                  <td>
                    {LEVELS[level].id} {LEVELS[level].name}
                    {level > c.cap ? ", above the cap" : ""}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Drawn>
  );
}
