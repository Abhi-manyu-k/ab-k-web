"use client";

import { useId, useState } from "react";

// Model v2, U3c vs U0, rounded USD per machine-year before the digital fee.
// autonomy-dividend @ 23ab5a1, reports/economic_validation_v2/tables:
// breakeven_pricing.csv (central means) and stress_tests_and_value_destruction.csv (K2).
const scenarios = [
  {
    name: "Base case",
    detail: "Faster repairs give the customer more production time.",
    savings: 210568,
    margin: -4810,
  },
  {
    name: "False alarms",
    detail: "Downtime costs less and one in four alerts is a false alarm.",
    savings: 30014,
    margin: -3556,
  },
  {
    name: "Expert shortage",
    detail: "Too few engineers are available to review a flood of alerts.",
    savings: -41129,
    margin: -10789,
  },
];

const dollars = (amount: number) => "$" + Math.abs(amount).toLocaleString("en-US");
const signed = (amount: number) => (amount < 0 ? "−" : amount > 0 ? "+" : "") + dollars(amount);

// Keep the same scale (−$150k to +$225k) as the reader moves between scenarios.
function BalanceRow({ label, value }: { label: string; value: number }) {
  const width = (Math.abs(value) / 375000) * 100;
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 border-t rule py-2 sm:grid-cols-[11rem_1fr_6rem] sm:gap-y-0 sm:py-3">
      <dt>{label}</dt>
      <dd className="text-right font-mono text-ink sm:col-start-3">{signed(value)}</dd>
      <dd aria-hidden="true" className="relative col-span-2 row-start-2 h-6 sm:col-span-1 sm:col-start-2 sm:row-start-1">
        <span className="absolute left-[40%] h-full w-px bg-muted" />
        <span
          className={`absolute top-2 h-2 ${value < 0 ? "bg-ink-2" : "bg-signal"}`}
          style={{ left: `${value < 0 ? 40 - width : 40}%`, width: `${width}%` }}
        />
      </dd>
    </div>
  );
}

export function ContractPricing() {
  const id = useId();
  const [scenario, setScenario] = useState(scenarios[0]);
  const [fee, setFee] = useState(40000);
  // A flat rider transfers exactly the same amount between parties, leaving operations unchanged.
  const savings = scenario.savings - fee;
  const margin = scenario.margin + fee;
  const total = savings + margin;
  const verdict = total < 0
    ? "No price works for both sides."
    : margin < 0
      ? "The fee is too low for the provider."
      : savings < 0
        ? "The fee costs more than the customer saves."
        : "Both sides gain at this price.";

  return (
    <div className="text-sm">
      <fieldset>
        <legend className="sr-only">Operating conditions</legend>
        <div className="flex flex-wrap gap-x-3 text-[13px] min-[360px]:gap-x-5 min-[360px]:text-sm sm:gap-x-8">
          {scenarios.map((option) => (
            <label key={option.name} className="cursor-pointer py-3">
              <input
                type="radio"
                className="peer sr-only"
                name={id}
                checked={scenario === option}
                onChange={() => setScenario(option)}
              />
              <span className="pb-1 text-muted hover:text-ink peer-checked:border-b-2 peer-checked:border-signal peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-offset-4">
                {option.name}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-1 text-muted">{scenario.detail}</p>
      </fieldset>

      <label htmlFor={id} className="mt-7 flex items-baseline justify-between gap-3">
        <span>Annual subscription per machine</span>
        <span className="font-mono text-lg text-signal" aria-hidden="true">{dollars(fee)}</span>
      </label>
      <div className="relative">
        <svg aria-hidden="true" height="44" className="pointer-events-none absolute left-1.5 w-[calc(100%-12px)]">
          <line x2="100%" y1="22" y2="22" stroke="var(--color-muted)" />
          {Array.from({ length: 41 }, (_, i) => (
            <line key={i} x1={`${i * 2.5}%`} x2={`${i * 2.5}%`} y1="22" y2={i % 10 ? 27 : 33} stroke="var(--color-muted)" />
          ))}
        </svg>
        <input
          id={id}
          type="range"
          min={0}
          max={100000}
          step={500}
          value={fee}
          aria-valuetext={dollars(fee)}
          onChange={(event) => setFee(event.target.valueAsNumber)}
          className="contract-fee relative block h-11 w-full cursor-ew-resize appearance-none bg-transparent"
        />
      </div>
      <div aria-hidden="true" className="relative mx-1.5 mb-6 flex justify-between font-mono text-xs text-muted">
        <span>$0</span>
        {[25, 50, 75].map((n) => <span key={n} className="absolute -translate-x-1/2" style={{ left: `${n}%` }}>${n}k</span>)}
        <span>$100k</span>
      </div>

      <div aria-live="polite" aria-atomic="true">
        <dl>
          <BalanceRow label="Customer savings" value={savings} />
          <BalanceRow label="Provider margin change" value={margin} />
          <div className="flex justify-between gap-3 border-y rule py-3 text-ink">
            <dt>Combined {total < 0 ? "loss" : "gain"}</dt>
            <dd className="font-mono">{signed(total)}</dd>
          </div>
        </dl>
        <p className="mt-6 font-serif text-[1.4rem] font-light leading-tight text-ink">{verdict}</p>
        <p className="mt-2">
          {total < 0
            ? "Even at $0, the customer loses money. Raising the fee only shifts more of the loss to the customer."
            : `The provider breaks even at about ${dollars(scenario.margin)}. Above ${dollars(scenario.savings)}, the customer loses money.`}
        </p>
      </div>
    </div>
  );
}
