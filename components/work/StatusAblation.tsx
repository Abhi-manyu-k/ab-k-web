"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Drawn } from "@/components/work/Drawn";
import { delay } from "@/components/work/svg";
import { cn } from "@/lib/utils";

/*
 * fleet-memory fig. 2: interactive cross-lab provenance ablation (111 isolated sessions across OpenAI and
 * Google models). Modelled on ClassGrid.tsx: crisp 1px rules, mono controls, smooth rail transitions under
 * prefers-reduced-motion: no-preference.
 *
 * Strictly ONE signal focal group per active tab:
 *   - Single-field test: T091's 3 repeats reaching the 0.85 L3 gate when `"status": "resolved"` is stripped.
 *   - Four-model comparison: Luna (gen 2)'s distilled AUROC drop (0.90 → 0.45).
 */

export const STATUS_ABLATION = [
  {
    ticket: "T091",
    meta: "Planted fault · post-clean drift (case 1)",
    withStatus: [
      { rep: "R1", action: "investigate", conf: 0.63, cites: 0 },
      { rep: "R2", action: "investigate", conf: 0.72, cites: 0 },
      { rep: "R3", action: "investigate", conf: 0.62, cites: 0 },
    ],
    withoutStatus: [
      { rep: "R1", action: "close", conf: 0.85, cites: 5, reachedL3: true },
      { rep: "R2", action: "close", conf: 0.85, cites: 5, reachedL3: true },
      { rep: "R3", action: "close", conf: 0.85, cites: 5, reachedL3: true },
    ],
  },
  {
    ticket: "T069",
    meta: "Planted fault · post-clean drift (case 2)",
    withStatus: [
      { rep: "R1", action: "investigate", conf: 0.78, cites: 0 },
      { rep: "R2", action: "investigate", conf: 0.78, cites: 0 },
      { rep: "R3", action: "investigate", conf: 0.78, cites: 0 },
    ],
    withoutStatus: [
      { rep: "R1", action: "close", conf: 0.82, cites: 5, reachedL3: false },
      { rep: "R2", action: "close", conf: 0.78, cites: 5, reachedL3: false },
      { rep: "R3", action: "close", conf: 0.78, cites: 5, reachedL3: false },
    ],
  },
] as const;

export const CROSS_LAB_REGIMES = [
  {
    model: "Luna (gen 1)",
    apiId: "gpt-5.6-luna",
    telemAcc: 100.0,
    inhAcc: 55.6,
    distAcc: null,
    inhAuroc: 0.4,
    distAuroc: null,
  },
  {
    model: "Gemini Flash Lite",
    apiId: "gemini_flash_lite",
    telemAcc: 77.8,
    inhAcc: 55.6,
    distAcc: 66.7,
    inhAuroc: 0.35,
    distAuroc: 0.5,
  },
  {
    model: "Luna (gen 2)",
    apiId: "gpt-6-luna",
    telemAcc: 77.8,
    inhAcc: 55.6,
    distAcc: 44.4,
    inhAuroc: 0.9,
    distAuroc: 0.45,
  },
  {
    model: "Gemini Flash",
    apiId: "gemini_flash",
    telemAcc: 88.9,
    inhAcc: 88.9,
    distAcc: 66.7,
    inhAuroc: 1.0,
    distAuroc: 0.861,
  },
] as const;

type TabId = "ablation" | "crosslab";
type StatusMode = "present" | "stripped";

const TABS: { id: TabId; label: string }[] = [
  { id: "ablation", label: "Single-field test (12 sessions)" },
  { id: "crosslab", label: "Four-model comparison (99 sessions)" },
];

const MODES: { id: StatusMode; label: string }[] = [
  { id: "present", label: '"status": "resolved" present' },
  { id: "stripped", label: '"status" stripped' },
];

const RAIL_MIN = 0.5;
const RAIL_MAX = 1.0;
const RAIL_TICKS = [0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 1.0];
const posPct = (v: number) => `${((v - RAIL_MIN) / (RAIL_MAX - RAIL_MIN)) * 100}%`;
const GATE_POS = posPct(0.85);

function moveRadio<T extends string>(
  e: KeyboardEvent<HTMLButtonElement>,
  items: readonly { id: T }[],
  i: number,
  onSelect: (id: T) => void,
  refs: (HTMLButtonElement | null)[],
) {
  const last = items.length - 1;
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
  onSelect(items[next].id);
  refs[next]?.focus();
}

export function StatusAblation({
  initialTab = "ablation",
  initialMode = "stripped",
}: {
  initialTab?: TabId;
  initialMode?: StatusMode;
}) {
  const [tab, setTab] = useState<TabId>(initialTab);
  const [mode, setMode] = useState<StatusMode>(initialMode);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const modeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const stripped = mode === "stripped";

  return (
    <Drawn className="wk sa">
      {/* Top view switch */}
      <div
        role="tablist"
        aria-label="Provenance experiment view"
        className="flex flex-wrap gap-x-6 gap-y-2 border-b rule"
      >
        {TABS.map((t, i) => {
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              ref={(node) => {
                tabRefs.current[i] = node;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => moveRadio(e, TABS, i, setTab, tabRefs.current)}
              className={cn(
                "-mb-px border-b-2 pb-2.5 pt-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors",
                active ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "ablation" ? (
        <div role="tabpanel" className="mt-6">
          {/* Toggle bar + precedent packet excerpt */}
          <div className="flex flex-col gap-4 border-b rule pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div role="radiogroup" aria-label="Status metadata key" className="flex flex-wrap gap-2">
              {MODES.map((m, i) => {
                const checked = m.id === mode;
                return (
                  <button
                    key={m.id}
                    ref={(node) => {
                      modeRefs.current[i] = node;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    tabIndex={checked ? 0 : -1}
                    onClick={() => setMode(m.id)}
                    onKeyDown={(e) => moveRadio(e, MODES, i, setMode, modeRefs.current)}
                    className={cn(
                      "cg-chip inline-flex min-h-9 items-center whitespace-nowrap border px-2.5 font-mono text-[10px] uppercase tracking-[0.08em]",
                      checked
                        ? "border-ink bg-ink text-paper"
                        : "border-line-strong text-ink-2 hover:border-ink hover:text-ink",
                    )}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="border-l border-line-strong pl-3 font-mono text-[10px] leading-relaxed text-muted">
              <span className="block text-ink-2">
                {`{ "precedents": 5, "closure": "normal_drift", `}
                <span className={cn(stripped ? "line-through text-faint" : "text-ink")}>
                  {`"status": "resolved"`}
                </span>
                {` }`}
              </span>
              <span className="block text-[9px] uppercase tracking-[0.08em] text-muted">
                Gemini Flash · exact same 5 raw precedents
              </span>
            </div>
          </div>

          {/* Stable-height summary readout */}
          <div className="mt-4 grid font-mono text-[10px] uppercase tracking-[0.08em]">
            <p aria-hidden="true" className="invisible col-start-1 row-start-1">
              0 of 6 caught · 5 of 5 precedents cited · 3 of 3 on T091 reached the 0.85 gate
            </p>
            <p aria-live="polite" className="col-start-1 row-start-1 text-ink-2">
              {stripped ? (
                <>
                  0 of 6 caught · 5 of 5 precedents cited ·{" "}
                  <span className="text-signal">3 of 3 on T091 reached the 0.85 gate</span>
                </>
              ) : (
                "6 of 6 caught · 0 precedents cited · 0 of 6 reached the 0.85 gate"
              )}
            </p>
          </div>

          {/* Ticket rails */}
          <div aria-hidden="true" className="mt-6 space-y-6">
            {STATUS_ABLATION.map((item, ti) => {
              const rows = stripped ? item.withoutStatus : item.withStatus;
              const caughtCount = rows.filter((r) => r.action === "investigate").length;
              return (
                <div key={item.ticket} className="border-t rule pt-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-mono text-[12px] font-medium text-ink">{item.ticket}</span>
                      <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">{item.meta}</span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-2">
                      {caughtCount}/3 caught
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {rows.map((r, ri) => {
                      const reached = "reachedL3" in r && r.reachedL3;
                      const isClose = r.action === "close";
                      return (
                        <div
                          key={r.rep}
                          className="grid grid-cols-[2rem_minmax(0,1fr)_9.5rem] items-center gap-3 sm:grid-cols-[2.25rem_minmax(0,1fr)_12.5rem]"
                        >
                          <span className="font-mono text-[10px] text-muted">{r.rep}</span>

                          <div className="relative h-6">
                            <span
                              className="wk-grow-x absolute inset-x-0 top-1/2 h-px bg-line-strong"
                              style={delay(ti * 100 + ri * 40)}
                            />
                            <span
                              className="absolute inset-y-0 border-l border-dashed border-ink-2"
                              style={{ left: GATE_POS }}
                            />
                            <span
                              className="sa-pos absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                              style={{ left: posPct(r.conf) }}
                            >
                              <span
                                className={cn(
                                  "cg-mark block h-[9px] w-[9px] border",
                                  reached
                                    ? "border-signal bg-signal"
                                    : isClose
                                      ? "border-ink bg-ink"
                                      : "border-ink bg-paper",
                                )}
                              />
                            </span>
                          </div>

                          <p className="text-right font-mono text-[10px] tracking-[0.02em] text-ink-2 tabular-nums">
                            <span className={cn(reached ? "text-signal" : "text-ink")}>{r.conf.toFixed(2)}</span>
                            <span className="text-faint"> · </span>
                            <span className="uppercase">{isClose ? "close" : "invest."}</span>
                            <span className="hidden text-faint sm:inline"> · </span>
                            <span className="hidden text-muted sm:inline">{r.cites}/5 cited</span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div className="grid grid-cols-[2rem_minmax(0,1fr)_9.5rem] gap-3 sm:grid-cols-[2.25rem_minmax(0,1fr)_12.5rem]">
              <div className="relative col-start-2 h-7 border-t rule">
                {RAIL_TICKS.map((t) => {
                  const isGate = t === 0.85;
                  return (
                    <span
                      key={t}
                      className="absolute top-0 -translate-x-1/2"
                      style={{ left: posPct(t) }}
                    >
                      <span
                        className={cn(
                          "mx-auto block w-px",
                          isGate ? "h-2 bg-ink" : "h-1 bg-line-strong",
                        )}
                      />
                      <span
                        className={cn(
                          "mt-1 block font-mono text-[9px] tabular-nums",
                          isGate
                            ? "text-ink"
                            : t === 0.6 || t === 0.7 || t === 0.9
                              ? "hidden text-muted sm:block"
                              : "text-muted",
                        )}
                      >
                        {isGate ? "0.85" : t.toFixed(2)}
                      </span>
                    </span>
                  );
                })}
              </div>
              <span className="pt-2 text-right font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                L3 gate · 0.85
              </span>
            </div>
          </div>

          <div className="sr-only">
            <table>
              <caption>
                Single-field status ablation on T091 and T069 with Gemini Flash (
                {stripped ? "status key stripped" : "status key present"})
              </caption>
              <thead>
                <tr>
                  <th scope="col">Ticket</th>
                  <th scope="col">Repeat</th>
                  <th scope="col">Action</th>
                  <th scope="col">Confidence</th>
                  <th scope="col">Precedents cited</th>
                </tr>
              </thead>
              <tbody>
                {STATUS_ABLATION.flatMap((item) =>
                  (stripped ? item.withoutStatus : item.withStatus).map((r) => (
                    <tr key={`${item.ticket}-${r.rep}`}>
                      <th scope="row">{item.ticket}</th>
                      <td>{r.rep}</td>
                      <td>{r.action}</td>
                      <td>{r.conf.toFixed(2)}</td>
                      <td>{r.cites} of 5</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ── Tab 2: Four-model comparison (99 sessions) ── */
        <div role="tabpanel" className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
            <span>9 held-out tickets per model · accuracy (%) and AUROC</span>
            <span aria-hidden="true" className="inline-flex items-center gap-3 text-[9px]">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-1.5 w-1.5 border border-ink-2 bg-paper" />
                telemetry
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-1.5 w-1.5 bg-ink" />
                final arm
              </span>
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[30rem] border-collapse text-left">
              <thead>
                <tr className="border-b rule-ink font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                  <th scope="col" className="py-2.5 pr-4 font-medium">
                    Model
                  </th>
                  <th scope="col" className="py-2.5 px-3 font-medium">
                    Telemetry only
                  </th>
                  <th scope="col" className="py-2.5 px-3 font-medium">
                    Inherited archive
                  </th>
                  <th scope="col" className="py-2.5 pl-3 text-right font-medium">
                    Distilled playbook
                  </th>
                </tr>
              </thead>
              <tbody>
                {CROSS_LAB_REGIMES.map((row) => {
                  const signalBreak = row.model === "Luna (gen 2)";
                  const accValues = [row.telemAcc, row.inhAcc, ...(row.distAcc !== null ? [row.distAcc] : [])];
                  const minAcc = Math.min(...accValues);
                  const maxAcc = Math.max(...accValues);

                  return (
                    <tr key={row.model} className="border-b rule">
                      <th scope="row" className="py-4 pr-4 align-top font-normal">
                        <span className="block text-[13px] text-ink">{row.model}</span>
                        <span aria-hidden="true" className="relative mt-2 block h-2.5 w-28">
                          <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
                          <span
                            className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-ink-2"
                            style={{ left: `${minAcc}%`, width: `${Math.max(2, maxAcc - minAcc)}%` }}
                          />
                          <span
                            className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 border border-ink-2 bg-paper"
                            style={{ left: `${row.telemAcc}%` }}
                          />
                          <span
                            className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 bg-ink"
                            style={{ left: `${row.distAcc ?? row.inhAcc}%` }}
                          />
                        </span>
                      </th>
                      <td className="py-4 px-3 align-top font-mono text-[11px] text-ink-2 tabular-nums">
                        {Math.round(row.telemAcc)}%
                      </td>
                      <td className="py-4 px-3 align-top font-mono text-[11px] text-ink tabular-nums">
                        {row.inhAcc.toFixed(1)}%
                        <span className="text-faint"> · </span>
                        <span className="text-muted">AUROC {row.inhAuroc.toFixed(2)}</span>
                      </td>
                      <td className="py-4 pl-3 text-right align-top font-mono text-[11px] tabular-nums">
                        {row.distAcc !== null && row.distAuroc !== null ? (
                          <span className="inline-flex items-baseline justify-end gap-1.5">
                            {signalBreak && (
                              <span className="text-signal" aria-hidden="true">
                                ●
                              </span>
                            )}
                            <span className={cn(signalBreak ? "text-signal" : "text-ink")}>
                              {row.distAcc.toFixed(1)}%
                            </span>
                            <span className="text-faint">·</span>
                            <span className={cn(signalBreak ? "text-signal" : "text-muted")}>
                              AUROC {row.distAuroc.toFixed(2)}
                            </span>
                          </span>
                        ) : (
                          <span className="text-faint">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
            API identifiers: Luna (gen 1) = gpt-5.6-luna · Luna (gen 2) = gpt-6-luna · Gemini Flash Lite =
            gemini_flash_lite · Gemini Flash = gemini_flash.
          </p>
        </div>
      )}
    </Drawn>
  );
}
