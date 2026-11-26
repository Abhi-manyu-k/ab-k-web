import { Reveal } from "@/components/ui/Reveal";

/*
 * The Autonomy Dividend: the eight pre-registered hypotheses (autonomy-dividend docs/QUESTIONS.md H1–H8), set as a
 * register in the drawing-register row style. The header rule holds still; the rows land in turn.
 */

const HYPOTHESES = [
  {
    no: "H1",
    title: "Approval is the slow step",
    prediction:
      "With approvers on shift 16 hours a day, five days a week, moving every class from L1 to L2 recovers less than half the uptime that moving to L3 recovers.",
    falsified: "L2 recovers half or more.",
  },
  {
    no: "H2",
    title: "Most of the dividend comes before the agent acts",
    prediction:
      "Under an availability contract, the largest single step is L0 → L1, diagnosis and recommendation. It is larger than L2 → L3, the step the framework calls hard.",
    falsified: "Any other step is larger, beyond its interval.",
  },
  {
    no: "H3",
    title: "The contract decides the sign",
    prediction:
      "At L3 the provider gains nothing, or loses, under time and materials, and gains under an availability guarantee.",
    falsified: "L3 pays under time and materials, or fails to pay under the guarantee.",
  },
  {
    no: "H4",
    title: "Risk lives in a few classes",
    prediction:
      "At full autonomy, three or fewer of the nine classes carry 80 % of expected incident loss, and no uniform level beats the risk-tiered profile.",
    falsified: "The top three carry under 60 %, or a uniform profile dominates.",
  },
  {
    no: "H5",
    title: "There is a break-even agent quality",
    prediction: "L3 starts to beat L2 at a diagnostic accuracy between 0.85 and 0.97.",
    falsified: "The break-even is below 0.70 or above 0.99.",
  },
  {
    no: "H6",
    title: "A tired approver is worse than a policy",
    prediction: "With scarce approvers, severe incidents are more frequent at L2 than at L3.",
    falsified: "L2 is never worse, at any approver capacity.",
  },
  {
    no: "H7",
    title: "The tail is a fleet event",
    prediction:
      "With the agent's errors correlated across the fleet and no monitoring, the worst 5 % of years at L3 cost at least three times as much as with the same errors spread independently. Monitoring and a kill switch remove at least half of that gap.",
    falsified: "The ratio is under 1.5, or the controls remove under 20 %.",
  },
  {
    no: "H8",
    title: "Controls are a fixed cost",
    prediction: "Net of control costs, L3 pays at 100 tools and does not at 10.",
    falsified: "The sign is the same at both fleet sizes.",
  },
] as const;

const COLS = "md:grid-cols-[3.5rem_1.25fr_1fr_5.5rem]";

export function HypothesisRegister() {
  return (
    <div data-xray="Figure" className="work-register my-14 lg:-mx-24 lg:my-20">
      <div
        className={`hidden border-b rule-ink pb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted md:grid md:gap-x-6 ${COLS}`}
        aria-hidden="true"
      >
        <span>No.</span>
        <span>Prediction</span>
        <span>Falsified if</span>
        <span>Verdict</span>
      </div>

      <Reveal as="ol" stagger className="m-0 list-none p-0" aria-label="Hypotheses, each with the result that would falsify it">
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
              <p className="mt-1 text-sm leading-relaxed text-ink-2 md:mt-0">{h.falsified}</p>
            </div>
            <span className="col-start-3 row-start-1 self-start md:col-start-auto md:row-start-auto">
              <span className="inline-block border border-line-strong px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                <span className="sr-only">Verdict: </span>
                Open
              </span>
            </span>
          </li>
        ))}
      </Reveal>
    </div>
  );
}
