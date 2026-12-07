import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

/*
 * The Autonomy Dividend: the eight pre-registered hypotheses (autonomy-dividend docs/QUESTIONS.md H1–H8), set as a
 * register in the drawing-register row style with their scaled-run verdicts.
 * The header rule holds still; the rows land in turn. No signal colour is used here: a falsified hypothesis is a
 * valid result, not an alarm.
 */

type Verdict = "Supported" | "Inconclusive" | "Falsified";

const HYPOTHESES: readonly {
  no: string;
  title: string;
  prediction: string;
  falsified: string;
  result: string;
  verdict: Verdict;
}[] = [
  {
    no: "H1",
    title: "Approval is the slow step",
    prediction:
      "With approvers on shift 16 hours a day, five days a week, moving every class from L1 to L2 recovers less than half the uptime that moving to L3 recovers.",
    falsified: "L2 recovers half or more.",
    result:
      "L3 sits 0.64 pp below L1 (and L2 sits 1.94 pp below) because weekday approval queues still bottleneck the L2-capped classes.",
    verdict: "Inconclusive",
  },
  {
    no: "H2",
    title: "Most of the dividend comes before the agent acts",
    prediction:
      "Under an availability contract, the largest single step is L0 → L1, diagnosis and recommendation. It is larger than L2 → L3, the step the framework calls hard.",
    falsified: "Any other step is larger, beyond its interval.",
    result: "L0 → L1 adds +3.91% of annual fee against +1.40% for L2 → L3 — the largest step on the staircase.",
    verdict: "Supported",
  },
  {
    no: "H3",
    title: "The contract decides the sign",
    prediction:
      "At L3 the provider gains nothing, or loses, under time and materials, and gains under an availability guarantee.",
    falsified: "L3 pays under time and materials, or fails to pay under the guarantee.",
    result: "The same L3 policy loses 4.44% of fee under time and materials and gains 1.44% under an availability guarantee.",
    verdict: "Supported",
  },
  {
    no: "H4",
    title: "Risk lives in a few classes",
    prediction:
      "At full autonomy, three or fewer of the nine classes carry 80 % of expected incident loss, and no uniform level beats the risk-tiered profile.",
    falsified: "The top three carry under 60 %, or a uniform profile dominates.",
    result:
      "The top three classes carry 92.8% of uncapped loss (release to production alone 79.8%); the risk-tiered profile sits undominated on the margin–risk frontier.",
    verdict: "Supported",
  },
  {
    no: "H5",
    title: "There is a break-even agent quality",
    prediction: "L3 starts to beat L2 at a diagnostic accuracy between 0.85 and 0.97.",
    falsified: "The break-even is below 0.70 or above 0.99.",
    result:
      "Falsified at the unadjusted 95% cutoff, but inconclusive after Bonferroni-8 correction. Under availability alone, L3 beats L2 down to 0.50 accuracy because escaping the approval queue dominates; once tail risk is priced in, break-even appears around 0.69–0.74.",
    verdict: "Inconclusive",
  },
  {
    no: "H6",
    title: "A tired approver is worse than a policy",
    prediction: "With scarce approvers, severe incidents are more frequent at L2 than at L3.",
    falsified: "L2 is never worse, at any approver capacity.",
    result:
      "Under scarce approvers, L2 triggers roughly 7.4 more severe incidents per tool-year than L3 (3.1 at base capacity, 0.17 with ample approvers).",
    verdict: "Supported",
  },
  {
    no: "H7",
    title: "The tail is a fleet event",
    prediction:
      "With the agent's errors correlated across the fleet and no monitoring, the worst 5 % of years at L3 cost at least three times as much as with the same errors spread independently. Monitoring and a kill switch remove at least half of that gap.",
    falsified: "The ratio is under 1.5, or the controls remove under 20 %.",
    result:
      "Short random fleet-wide error bursts raise the 5% tail by only 1.04× (below 1.5×) because L2 caps absorb them — unlike persistent archive poisoning in fleet-memory (about 2× tail loss in the same simulator).",
    verdict: "Falsified",
  },
  {
    no: "H8",
    title: "Controls are a fixed cost",
    prediction: "Net of control costs, L3 pays at 100 tools and does not at 10.",
    falsified: "The sign is the same at both fleet sizes.",
    result: "Net of governance costs, L3 loses 7.02% of fee at 10 tools and gains 1.43% at 100 tools; break-even is 32 tools.",
    verdict: "Supported",
  },
];

const VERDICT_STYLE: Record<Verdict, string> = {
  Supported: "border-ink text-ink",
  Falsified: "border-line-strong text-ink-2",
  Inconclusive: "border-line-strong text-muted",
};

const COLS = "md:grid-cols-[3.5rem_1.15fr_1.1fr_7.25rem]";

export function HypothesisRegister() {
  return (
    <div data-xray="Figure" className="work-register my-14 lg:-mx-24 lg:my-20">
      <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        Draft scaled run (provisional) · Bonferroni-8 corrected · full-scale sensitivity pass open
      </p>

      <div
        className={`hidden border-b rule-ink pb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted md:grid md:gap-x-6 ${COLS}`}
        aria-hidden="true"
      >
        <span>No.</span>
        <span>Prediction</span>
        <span>Falsified if · Scaled result</span>
        <span>Verdict</span>
      </div>

      <Reveal as="ol" stagger className="m-0 list-none p-0" aria-label="Hypotheses with scaled-run verdicts">
        {HYPOTHESES.map((h) => (
          <li
            key={h.no}
            className={`grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-x-4 border-b rule py-6 md:gap-x-6 ${COLS}`}
          >
            <span className="pt-1.5 font-mono text-[11px] text-muted">{h.no}</span>
            <div className="min-w-0">
              <p className="serif text-xl text-ink">{h.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{h.prediction}</p>
            </div>
            <div className="col-span-2 col-start-2 mt-4 md:col-span-1 md:col-start-auto md:mt-0 md:pt-1">
              <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted md:sr-only">Falsified if</p>
              <p className="mt-1 text-sm leading-relaxed text-muted md:mt-0">{h.falsified}</p>
              <p className="mt-2.5 border-t border-line pt-2 text-[13px] leading-relaxed text-ink-2">
                <span className="mr-1.5 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">Result</span>
                {h.result}
              </p>
            </div>
            <span className="col-start-3 row-start-1 self-start md:col-start-auto md:row-start-auto md:pt-1">
              <span
                className={cn(
                  "inline-block border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em]",
                  VERDICT_STYLE[h.verdict],
                )}
              >
                <span className="sr-only">Verdict: </span>
                {h.verdict}
              </span>
            </span>
          </li>
        ))}
      </Reveal>
    </div>
  );
}
