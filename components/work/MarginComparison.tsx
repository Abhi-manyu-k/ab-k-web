import { Drawn } from "@/components/work/Drawn";
import { delay } from "@/components/work/svg";

// Economic validation report v2, §2, central U3c vs U0. USD per tool-year.
// Each interval is conditional on the central assumptions, not the wider stress tests.
const contracts = [
  { label: "Time and materials", value: -23502, low: -24619, high: -22385 },
  { label: "Fixed fee", value: -4810, low: -7540, high: -2080 },
  { label: "Uptime guarantee", value: -2068, low: -4799, high: 662 },
  { label: "Uptime and shared risk", value: -561, low: -3774, high: 2651 },
  { label: "Fixed fee + subscription", value: 35190, low: 32460, high: 37920 },
];

const dollars = (value: number) => `${value < 0 ? "−" : "+"}$${Math.abs(value).toLocaleString("en-US")}`;
const position = (value: number) => `${50 + value / 800}%`;

export function MarginComparison() {
  return (
    <Drawn className="wk">
      <div className="mb-3 grid grid-cols-3 font-mono text-[11px] tracking-wider text-muted sm:mr-24 sm:ml-48">
        <span>−$40k</span><span className="text-center">$0</span><span className="text-right">+$40k</span>
      </div>
      {contracts.map(({ label, value, low, high }, i) => (
        <div key={label} className="grid grid-cols-[1fr_auto] items-center border-t rule pt-3 sm:grid-cols-[12rem_1fr_6rem] sm:pt-0">
          <span className="text-sm">{label}</span>
          <svg aria-hidden="true" width="100%" height="54" className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
            <line x1="50%" x2="50%" y2="54" stroke="var(--color-muted)" />
            <rect
              x={position(Math.min(0, value))}
              y="16"
              width={`${Math.abs(value) / 800}%`}
              height="11"
              className={`wk-grow-x ${value < 0 ? "wk-from-right fill-ink-2" : "fill-signal"}`}
              style={delay(80 * i)}
            />
            <g className="wk-fade" stroke="var(--color-ink)" style={delay(350 + 80 * i)}>
              <line x1={position(low)} x2={position(high)} y1="35" y2="35" />
              {[low, high].map((end) => (
                <line key={end} x1={position(end)} x2={position(end)} y1="32" y2="38" />
              ))}
            </g>
          </svg>
          <span className={`text-right font-mono text-sm ${value > 0 ? "text-signal" : "text-ink"}`}>
            {dollars(value)}
            <span className="sr-only">, 95% confidence interval from {dollars(low)} to {dollars(high)}</span>
          </span>
        </div>
      ))}
      <div className="flex items-center gap-2 border-t rule pt-4 text-xs text-muted">
        <svg width="26" height="10" aria-hidden="true" stroke="currentColor">
          <path d="M1 1v8m0-4h24m0-4v8" />
        </svg>
        95% confidence interval within this simulation
      </div>
    </Drawn>
  );
}
