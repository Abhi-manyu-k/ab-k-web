import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { Drawn } from "@/components/work/Drawn";
import { delay } from "@/components/work/svg";
import { framework } from "@/lib/content";
import { cn } from "@/lib/utils";

/*
 * /work: an assembly drawing of how the pieces feed each other. The framework and fleet-lab feed The Autonomy
 * Dividend; the ● on its kind (the assembly's output) is the one signal mark.
 *
 * md+: the two inputs stacked on the left, the output on the right, joined by orthogonal connectors whose
 * positions are worked out from the grid (two equal rows, a 2.5rem gap). Below md: a column, input → output ← input.
 * Entrance (work.css, `.wk`): each connector is drawn segment by segment, then its arrowhead and label land.
 */

const NODES = {
  framework: {
    href: "/framework",
    kind: "Framework",
    title: `${framework.code} v${framework.version}`,
    line: "What each level needs.",
  },
  fleet: { href: "/work/fleet-lab", kind: "P-01 · Benchmark", title: "fleet-lab", line: "How often agents are wrong, and how." },
  dividend: {
    href: "/work/autonomy-dividend",
    kind: "P-02 · Simulation study",
    title: "The Autonomy Dividend",
    line: "What each level is worth, and what it risks.",
    output: true,
  },
};

const LABEL_1 = "levels L0–L4, per action class";
const LABEL_2 = "agent error rates";

function Node({
  node,
  className,
}: {
  node: { href: string; kind: string; title: string; line: string; output?: boolean };
  className?: string;
}) {
  return (
    <Link href={node.href} className={cn("wm-node relative block border border-line-strong p-5", className)}>
      <span className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        <span>
          {node.output && (
            <span className="text-signal" aria-hidden="true">
              ●{" "}
            </span>
          )}
          {node.kind}
        </span>
        <ArrowRight className="wm-arrow h-3 w-3 shrink-0 text-ink" aria-hidden="true" />
      </span>
      <span className="serif mt-6 block text-2xl text-ink">{node.title}</span>
      <span className="mt-2 block text-sm text-muted">{node.line}</span>
    </Link>
  );
}

/** A connector label sitting on its line (the paper behind it breaks the line). */
function OnLine({ children, style, className }: { children: string; style?: CSSProperties; className?: string }) {
  return (
    <span
      className={cn(
        "wk-fade absolute block max-w-[13rem] -translate-x-1/2 -translate-y-1/2 bg-paper px-1.5 py-0.5 text-center font-mono text-[9px] uppercase leading-tight tracking-[0.08em] text-balance text-muted",
        className,
      )}
      style={style}
    >
      {children}
    </span>
  );
}

/** Open arrowhead, pointing right (rotate for other directions). */
function Head({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" className={cn("wk-fade absolute", className)} style={style}>
      <path d="M1 1L7 4L1 7" fill="none" stroke="var(--color-ink-2)" strokeWidth="1" strokeLinecap="square" />
    </svg>
  );
}

// md+ geometry inside the middle column, which spans both rows: rows are equal, the gap is G.
const G = "2.5rem";
const IN_1 = `calc(25% - ${G} / 4)`; // node 1's middle
const IN_2 = `calc(75% + ${G} / 4)`; // node 2's middle
const OUT_1 = "calc(50% - 12px)"; // entry points into node 3
const OUT_2 = "calc(50% + 12px)";
const ELBOW = "70%";
const RUN = "calc(70% - 1rem)"; // a label never runs past the elbow

export function WorkMap({ className }: { className?: string }) {
  return (
    <Drawn
      data-xray="Figure"
      className={cn(
        "wk wm grid max-w-5xl md:grid-cols-[minmax(0,1fr)_minmax(11rem,0.9fr)_minmax(0,1fr)] md:grid-rows-2 md:gap-y-10",
        className,
      )}
    >
      <Node node={NODES.framework} className="order-1 md:order-none md:col-start-1 md:row-start-1" />
      <Node node={NODES.fleet} className="order-5 md:order-none md:col-start-1 md:row-start-2" />
      <Node node={NODES.dividend} className="order-3 md:order-none md:col-start-3 md:row-span-2 md:row-start-1 md:self-center" />

      {/* md+: orthogonal connectors in the middle column */}
      <div aria-hidden="true" className="relative hidden md:col-start-2 md:row-span-2 md:row-start-1 md:block">
        {/* framework → dividend */}
        <span className="wk-grow-x absolute left-0 h-px bg-ink-2" style={{ top: IN_1, width: ELBOW, ...delay(0) }} />
        <span
          className="wk-grow-y absolute w-px bg-ink-2"
          style={{ left: ELBOW, top: IN_1, bottom: `calc(100% - ${OUT_1})`, ...delay(320) }}
        />
        <span className="wk-grow-x absolute right-px h-px bg-ink-2" style={{ left: ELBOW, top: OUT_1, ...delay(560) }} />
        <Head className="right-0 -translate-y-1/2" style={{ top: OUT_1, ...delay(820) }} />
        <OnLine style={{ left: `calc(${ELBOW} / 2)`, top: IN_1, maxWidth: RUN, ...delay(360) }}>{LABEL_1}</OnLine>

        {/* fleet-lab → dividend */}
        <span className="wk-grow-x absolute left-0 h-px bg-ink-2" style={{ top: IN_2, width: ELBOW, ...delay(80) }} />
        <span
          className="wk-grow-y wk-from-bottom absolute w-px bg-ink-2"
          style={{ left: ELBOW, top: OUT_2, bottom: `calc(100% - ${IN_2})`, ...delay(400) }}
        />
        <span className="wk-grow-x absolute right-px h-px bg-ink-2" style={{ left: ELBOW, top: OUT_2, ...delay(640) }} />
        <Head className="right-0 -translate-y-1/2" style={{ top: OUT_2, ...delay(900) }} />
        <OnLine style={{ left: `calc(${ELBOW} / 2)`, top: IN_2, maxWidth: RUN, ...delay(440) }}>{LABEL_2}</OnLine>
      </div>

      {/* Below md: framework ↓ dividend ↑ fleet-lab */}
      <div aria-hidden="true" className="relative order-2 h-20 md:hidden">
        <span className="wk-grow-y absolute top-0 bottom-px left-1/2 w-px bg-ink-2" />
        <Head className="bottom-0 left-1/2 -ml-1 rotate-90" style={delay(420)} />
        <OnLine style={{ left: "50%", top: "50%", ...delay(200) }}>{LABEL_1}</OnLine>
      </div>
      <div aria-hidden="true" className="relative order-4 h-20 md:hidden">
        <span className="wk-grow-y wk-from-bottom absolute top-px bottom-0 left-1/2 w-px bg-ink-2" style={delay(120)} />
        <Head className="top-0 left-1/2 -ml-1 -rotate-90" style={delay(540)} />
        <OnLine style={{ left: "50%", top: "50%", ...delay(320) }}>{LABEL_2}</OnLine>
      </div>
    </Drawn>
  );
}
