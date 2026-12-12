import { Drawn } from "@/components/work/Drawn";
import { ARCHIVE_SHIFTS } from "@/components/work/MemoryCollapse";
import { delay } from "@/components/work/svg";

const conditions = [
  ["telemetry", "Sensors only"],
  ["inherited", "Past closures"],
  ["corrected", "After audit"],
] as const;

const total = 18;

export function TicketStrip() {
  const [luna] = ARCHIVE_SHIFTS;

  return (
    <Drawn as="figure" className="wk work-register break-inside-avoid" data-xray="Ticket outcomes">
      <figcaption className="note border-b rule pb-3">
        <span className="text-signal">P-03</span> &nbsp; / &nbsp; Luna (gen 1) · <span className="whitespace-nowrap">{total} held-out tickets</span>
      </figcaption>
      <div className="grid gap-4 py-6">
        {conditions.map(([key, label], row) => {
          const acted = luna.l3Count[key];
          const wrong = luna.l3Wrong[key];
          const right = acted - wrong;
          return (
            <div key={key} className="grid grid-cols-[1fr_auto] items-center gap-y-2 sm:grid-cols-[8rem_1fr_6rem]">
              <span>{label}</span>
              <span className="sr-only">
                {right} correct automatic actions, {total - acted} without automatic action,
              </span>
              <div aria-hidden="true" className="col-span-2 row-start-2 grid grid-cols-18 place-items-center sm:col-span-1 sm:col-start-2 sm:row-start-1">
                {Array.from({ length: total }, (_, i) => (
                  <svg key={i} viewBox="0 0 16 16" className="wk-fade w-full max-w-4" style={delay(row * 235 + i * 22)}>
                    {i < right ? (
                      <circle cx="8" cy="8" r="5" className="fill-ink" />
                    ) : i < acted ? (
                      <path d="M4.5 4.5 11.5 11.5 M4.5 11.5 11.5 4.5" strokeWidth="1.6" className="stroke-signal-ink" />
                    ) : (
                      <circle cx="8" cy="8" r="1.4" className="fill-muted" />
                    )}
                  </svg>
                ))}
              </div>
              <span className="relative mr-4 justify-self-end font-mono text-xs text-ink">
                {wrong} wrong
                {key === "inherited" && (
                  <svg aria-hidden="true" className="absolute -left-3 -top-2 h-8 w-20 text-signal" viewBox="0 0 80 32">
                    <path
                      className="wk-draw [--wk-dur:560ms]"
                      style={delay(780)}
                      pathLength="1"
                      d="M58 4C42 1 4 7 3 18S43 33 67 24 68 0 33 5"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1 sm:flex sm:gap-x-5 border-t rule pt-3 text-xs text-muted">
        <span><span className="text-ink">●</span> Correct action</span>
        <span><span className="text-signal">×</span> Wrong action</span>
        <span>· No automatic action</span>
        <span className="sm:ml-auto">Sorted by outcome</span>
      </div>
    </Drawn>
  );
}
