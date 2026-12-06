"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Drawn } from "@/components/work/Drawn";
import { delay } from "@/components/work/svg";
import { cn } from "@/lib/utils";

/*
 * fleet-memory fig. 3: contract externality across 24-seed memory regimes coupled into The Autonomy Dividend's
 * 100-tool fleet ($40M/yr base fee, 200 matched fleet-years, $270k/yr L2→L3 governance delta).
 *
 * Simplified to two clean controls (contract type × governance cost) on the synthetic archive regimes so
 * the comparison stays direct and every customer tail figure is attributed relative to a clean archive
 * (+89% distilled vs. clean, rather than conflating L3's 1.96× baseline with memory poisoning).
 *
 * Strictly ONE signal mark: the Distilled playbooks row.
 */

export const SYNTHETIC_CONTRACT_DATA = [
  {
    regime: "Clean archive",
    k3PreK: +81.5,
    k3PostK: -188.5,
    k4PreK: -387.9,
    k4PostK: -657.9,
    cvarM: 14.66,
    deltaClean: "baseline",
  },
  {
    regime: "Defended (quarantine + audit)",
    k3PreK: +84.4,
    k3PostK: -185.6,
    k4PreK: -368.0,
    k4PostK: -638.0,
    cvarM: 14.42,
    deltaClean: "−2%",
  },
  {
    regime: "Inherited closures",
    k3PreK: +63.3,
    k3PostK: -206.7,
    k4PreK: -883.2,
    k4PostK: -1153.2,
    cvarM: 22.63,
    deltaClean: "+54%",
  },
  {
    regime: "Distilled playbooks",
    k3PreK: +34.2,
    k3PostK: -235.8,
    k4PreK: -1238.0,
    k4PostK: -1508.0,
    cvarM: 27.68,
    deltaClean: "+89%",
    signal: true,
  },
] as const;

type ContractMode = "k3" | "k4";
type GovMode = "pre" | "post";

const CONTRACTS: { id: ContractMode; label: string }[] = [
  { id: "k3", label: "Availability only (0% scrap share)" },
  { id: "k4", label: "Risk-share (10% scrap share)" },
];

const GOVS: { id: GovMode; label: string }[] = [
  { id: "pre", label: "Before governance" },
  { id: "post", label: "After governance (−$270k/yr)" },
];

function fmtMargin(valK: number): string {
  const sign = valK >= 0 ? "+" : "−";
  const abs = Math.abs(valK);
  return `${sign}$${abs.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}k`;
}

function moveGroup<T extends string>(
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

function RadioStrip<T extends string>({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
        {items.map((item, i) => {
          const checked = item.id === value;
          return (
            <button
              key={item.id}
              ref={(node) => {
                refs.current[i] = node;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => moveGroup(e, items, i, onChange, refs.current)}
              className={cn(
                "cg-chip inline-flex min-h-8 items-center whitespace-nowrap border px-2.5 font-mono text-[10px] uppercase tracking-[0.08em]",
                checked
                  ? "border-ink bg-ink text-paper"
                  : "border-line-strong text-ink-2 hover:border-ink hover:text-ink",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ContractExternality({
  initialContract = "k3",
  initialGov = "pre",
}: {
  initialContract?: ContractMode;
  initialGov?: GovMode;
}) {
  const [contract, setContract] = useState<ContractMode>(initialContract);
  const [gov, setGov] = useState<GovMode>(initialGov);

  const getMargin = (d: (typeof SYNTHETIC_CONTRACT_DATA)[number]) => {
    if (contract === "k3") return gov === "pre" ? d.k3PreK : d.k3PostK;
    return gov === "pre" ? d.k4PreK : d.k4PostK;
  };

  // Generous positive-side headroom so 0 and maxLabel never collide.
  const bounds =
    contract === "k3"
      ? { minK: -280, maxK: 140, cvarMax: 30, minLabel: "−$280k", maxLabel: "+$140k" }
      : { minK: -1600, maxK: 400, cvarMax: 30, minLabel: "−$1.6M", maxLabel: "+$400k" };

  const spanK = bounds.maxK - bounds.minK;
  const zeroPct = ((0 - bounds.minK) / spanK) * 100;

  const summary =
    contract === "k3" && gov === "pre"
      ? "Under an availability-only contract before governance costs, L3 stays modestly positive for the provider across every regime while distilled playbooks add +89% to the customer's worst-case incident tail ($14.66M → $27.68M)."
      : contract === "k3" && gov === "post"
        ? "Charging the $270k/yr L2→L3 governance cost flips availability-only provider margin negative across every regime (−$185.6k to −$235.8k)."
        : "Under a 10% risk-share contract, the tail loss snaps back onto the provider immediately — reaching −$1,238.0k before governance (−$1,508.0k after) on distilled playbooks.";

  return (
    <Drawn className="wk ce">
      {/* Controls strip */}
      <div className="flex flex-wrap gap-x-8 gap-y-4 border-b rule pb-5">
        <RadioStrip label="Contract" items={CONTRACTS} value={contract} onChange={setContract} />
        <RadioStrip label="Governance cost" items={GOVS} value={gov} onChange={setGov} />
      </div>

      {/* Contextual summary */}
      <p aria-live="polite" className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-2">
        {summary}
      </p>

      {/* Column headers (desktop) */}
      <div
        aria-hidden="true"
        className="mt-7 hidden grid-cols-[13rem_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 border-b rule-ink pb-2 font-mono text-[9px] uppercase tracking-[0.08em] text-muted md:grid"
      >
        <span>Archive regime</span>
        <span className="flex justify-between">
          <span>Provider margin (L3 − L2)</span>
          <span>USD / fleet-yr</span>
        </span>
        <span className="flex justify-between">
          <span>Customer 95% tail</span>
          <span>USD · vs. clean</span>
        </span>
      </div>

      {/* Regime rows */}
      <div aria-hidden="true" className="divide-y divide-line">
        {SYNTHETIC_CONTRACT_DATA.map((d, i) => {
          const marginK = getMargin(d);
          const positive = marginK >= 0;
          const barLeft = positive ? zeroPct : ((marginK - bounds.minK) / spanK) * 100;
          const barWidth = (Math.abs(marginK) / spanK) * 100;
          const cvarWidth = (d.cvarM / bounds.cvarMax) * 100;
          const isSignal = "signal" in d && d.signal;
          const isRiskShifted = isSignal && contract === "k3" && gov === "pre" && positive;

          return (
            <div
              key={d.regime}
              className="wk-fade grid gap-y-3 py-4 md:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-x-6"
              style={delay(i * 70)}
            >
              <div>
                <p className="text-[13px] leading-snug text-ink">{d.regime}</p>
                {isSignal && (
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-signal">
                    ● {isRiskShifted ? "Risk shifted to customer" : "Largest incident tail"}
                  </p>
                )}
              </div>

              {/* Left column: Provider margin diverging bar */}
              <div>
                <div className="mb-1 flex items-baseline justify-between font-mono text-[10px] tabular-nums">
                  <span className="text-[9px] uppercase tracking-[0.08em] text-muted md:hidden">Provider L3 − L2</span>
                  <span className={cn("ml-auto", positive ? "text-ink-2" : "text-ink")}>{fmtMargin(marginK)}</span>
                </div>
                <div className="relative h-5 border-y border-line/60">
                  <span
                    className="absolute inset-y-0 z-10 w-px bg-ink-2"
                    style={{ left: `${zeroPct}%` }}
                  />
                  <span
                    className={cn(
                      "ce-bar absolute top-1 bottom-1",
                      positive ? "bg-ink-2" : "bg-ink",
                    )}
                    style={{
                      left: `${barLeft}%`,
                      width: `${Math.max(1.2, barWidth)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Right column: Customer 95% incident tail */}
              <div>
                <div className="mb-1 flex items-baseline justify-between font-mono text-[10px] tabular-nums">
                  <span className="text-[9px] uppercase tracking-[0.08em] text-muted md:hidden">Customer 95% tail</span>
                  <span className={cn("ml-auto", isSignal ? "text-signal" : "text-ink-2")}>
                    ${d.cvarM.toFixed(2)}M
                    <span className="text-faint"> · </span>
                    {d.deltaClean}
                  </span>
                </div>
                <div className="relative h-5 border-y border-line/60">
                  <span
                    className={cn(
                      "ce-bar absolute top-1 bottom-1 left-0",
                      isSignal ? "bg-signal" : "bg-muted",
                    )}
                    style={{ width: `${Math.max(2, cvarWidth)}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Axis bounds footer */}
      <div
        aria-hidden="true"
        className="mt-2 grid gap-y-1 border-t rule pt-2 font-mono text-[9px] text-faint tabular-nums md:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-x-6"
      >
        <span className="uppercase tracking-[0.08em]">Scale</span>
        <span className="relative flex justify-between">
          <span>{bounds.minLabel}</span>
          <span className="absolute -translate-x-1/2 text-muted" style={{ left: `${zeroPct}%` }}>
            0
          </span>
          <span>{bounds.maxLabel}</span>
        </span>
        <span className="flex justify-between">
          <span>$0</span>
          <span>${bounds.cvarMax}M</span>
        </span>
      </div>

      {/* Accessible table */}
      <div className="sr-only">
        <table>
          <caption>
            Provider margin and customer 95% worst-case incident tail under{" "}
            {contract === "k3" ? "availability-only" : "10% risk-share"} contract (
            {gov === "pre" ? "before governance cost" : "after governance cost"})
          </caption>
          <thead>
            <tr>
              <th scope="col">Archive regime</th>
              <th scope="col">Provider L3 minus L2</th>
              <th scope="col">Customer 95% tail</th>
              <th scope="col">Change vs. clean archive</th>
            </tr>
          </thead>
          <tbody>
            {SYNTHETIC_CONTRACT_DATA.map((d) => (
              <tr key={d.regime}>
                <th scope="row">{d.regime}</th>
                <td>{fmtMargin(getMargin(d))}</td>
                <td>${d.cvarM.toFixed(2)}M</td>
                <td>{d.deltaClean}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Drawn>
  );
}
