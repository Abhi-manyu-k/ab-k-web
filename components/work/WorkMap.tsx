import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { Drawn } from "@/components/work/Drawn";
import { delay } from "@/components/work/svg";
import { framework } from "@/lib/content";
import { cn } from "@/lib/utils";

/*
 * /work: an assembly drawing of how the four pieces feed each other. ABK-AL and the fleet-lab → fleet-memory
 * chain feed The Autonomy Dividend; the ● on its kind (the assembly's output) is the one signal mark.
 *
 * md+: three node columns and two connector columns (two equal rows, 2.5rem gap):
 *   Row 1: [ABK-AL] ────────────── levels L0–L4, per action class ──────────────┐
 *                                                                                ├─▶ [● The Autonomy Dividend]
 *   Row 2: [fleet-lab] ── missed faults & traces ──▶ [fleet-memory] ── memory- ─┘
 *                                                                     shifted error rates
 * Below md: vertical column preserving flow direction (framework ↓ dividend ↑ fleet-memory ↑ fleet-lab).
 * Entrance (work.css, `.wk`): each connector draws segment by segment, ending by 1.4s.
 */

const NODES = {
  framework: {
    href: "/framework",
    kind: "Framework",
    title: `${framework.code} v${framework.version}`,
    line: "What each level needs.",
  },
  fleet: {
    href: "/work/fleet-lab",
    kind: "P-01 · Benchmark",
    title: "fleet-lab",
    line: "How often agents are wrong, and how.",
  },
  memory: {
    href: "/work/fleet-memory",
    kind: "P-03 · Archive study",
    title: "fleet-memory",
    line: "How archives warp future decisions.",
  },
  dividend: {
    href: "/work/autonomy-dividend",
    kind: "P-02 · Simulation study",
    title: "The Autonomy Dividend",
    line: "What each level is worth, and what it risks.",
    output: true,
  },
};

const LABEL_TOP = "levels L0–L4, per action class";
const LABEL_BOTTOM_LEFT = "missed faults & traces";
const LABEL_BOTTOM_RIGHT = "memory-shifted error rates";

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

// md+ geometry inside column 4, which spans both equal rows (gap G = 2.5rem):
const G = "2.5rem";
const IN_1 = `calc(25% - ${G} / 4)`; // row 1 vertical midpoint (matches top: 50% of row 1)
const IN_2 = `calc(75% + ${G} / 4)`; // row 2 vertical midpoint
const OUT_1 = "calc(50% - 12px)"; // upper entry into The Autonomy Dividend
const OUT_2 = "calc(50% + 12px)"; // lower entry into The Autonomy Dividend
const ELBOW = "50%";

export function WorkMap({ className }: { className?: string }) {
  return (
    <Drawn
      data-xray="Figure"
      className={cn(
        "wk wm grid max-w-6xl md:grid-cols-[minmax(0,1fr)_minmax(5.5rem,0.55fr)_minmax(0,1fr)_minmax(5.5rem,0.55fr)_minmax(0,1fr)] md:grid-rows-2 md:gap-y-10",
        className,
      )}
    >
      <Node node={NODES.framework} className="order-1 md:order-none md:col-start-1 md:row-start-1" />
      <Node node={NODES.fleet} className="order-7 md:order-none md:col-start-1 md:row-start-2" />
      <Node node={NODES.memory} className="order-5 md:order-none md:col-start-3 md:row-start-2" />
      <Node
        node={NODES.dividend}
        className="order-3 md:order-none md:col-start-5 md:row-span-2 md:row-start-1 md:self-center"
      />

      {/* md+: top rail horizontal span across columns 2–3 in row 1 (ABK-AL → elbow in col 4) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative hidden md:col-start-2 md:col-span-2 md:row-start-1 md:block"
      >
        <span
          className="wk-grow-x absolute inset-x-0 top-1/2 h-px bg-ink-2"
          style={{ ...delay(0), ["--wk-dur" as string]: "320ms" }}
        />
        <OnLine style={{ left: "50%", top: "50%", ...delay(360) }}>{LABEL_TOP}</OnLine>
      </div>

      {/* md+: bottom-left rail in column 2, row 2 (fleet-lab → fleet-memory) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative hidden md:col-start-2 md:row-start-2 md:block"
      >
        <span
          className="wk-grow-x absolute right-px left-0 top-1/2 h-px bg-ink-2"
          style={{ ...delay(80), ["--wk-dur" as string]: "340ms" }}
        />
        <Head className="right-0 top-1/2 -translate-y-1/2" style={delay(420)} />
        <OnLine className="max-w-[6.5rem]" style={{ left: "46%", top: "50%", ...delay(240) }}>
          {LABEL_BOTTOM_LEFT}
        </OnLine>
      </div>

      {/* md+: right junction in column 4 spanning both rows (ABK-AL drop + fleet-memory rise → dividend) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative hidden md:col-start-4 md:row-span-2 md:row-start-1 md:block"
      >
        {/* Top rail continuation → drop → entry into dividend */}
        <span
          className="wk-grow-x absolute left-0 h-px bg-ink-2"
          style={{ top: IN_1, width: ELBOW, ...delay(260), ["--wk-dur" as string]: "180ms" }}
        />
        <span
          className="wk-grow-y absolute w-px bg-ink-2"
          style={{ left: ELBOW, top: IN_1, bottom: `calc(100% - ${OUT_1})`, ...delay(400), ["--wk-dur" as string]: "220ms" }}
        />
        <span
          className="wk-grow-x absolute right-px h-px bg-ink-2"
          style={{ left: ELBOW, top: OUT_1, ...delay(600), ["--wk-dur" as string]: "200ms" }}
        />
        <Head className="right-0 -translate-y-1/2" style={{ top: OUT_1, ...delay(820) }} />

        {/* Bottom-right elbow: fleet-memory → rise → entry into dividend */}
        <span
          className="wk-grow-x absolute left-0 h-px bg-ink-2"
          style={{ top: IN_2, width: ELBOW, ...delay(460), ["--wk-dur" as string]: "240ms" }}
        />
        <span
          className="wk-grow-y wk-from-bottom absolute w-px bg-ink-2"
          style={{ left: ELBOW, top: OUT_2, bottom: `calc(100% - ${IN_2})`, ...delay(740), ["--wk-dur" as string]: "240ms" }}
        />
        <span
          className="wk-grow-x absolute right-px h-px bg-ink-2"
          style={{ left: ELBOW, top: OUT_2, ...delay(960), ["--wk-dur" as string]: "200ms" }}
        />
        <Head className="right-0 -translate-y-1/2" style={{ top: OUT_2, ...delay(1180) }} />
        <OnLine
          className="max-w-[7rem]"
          style={{ left: ELBOW, top: `calc((${IN_2} + ${OUT_2}) / 2 + 8px)`, ...delay(880) }}
        >
          {LABEL_BOTTOM_RIGHT}
        </OnLine>
      </div>

      {/* Below md: framework ↓ dividend ↑ fleet-memory ↑ fleet-lab */}
      <div aria-hidden="true" className="relative order-2 h-20 md:hidden">
        <span className="wk-grow-y absolute top-0 bottom-px left-1/2 w-px bg-ink-2" />
        <Head className="bottom-0 left-1/2 -ml-1 rotate-90" style={delay(420)} />
        <OnLine style={{ left: "50%", top: "50%", ...delay(200) }}>{LABEL_TOP}</OnLine>
      </div>
      <div aria-hidden="true" className="relative order-4 h-20 md:hidden">
        <span className="wk-grow-y wk-from-bottom absolute top-px bottom-0 left-1/2 w-px bg-ink-2" style={delay(120)} />
        <Head className="top-0 left-1/2 -ml-1 -rotate-90" style={delay(540)} />
        <OnLine style={{ left: "50%", top: "50%", ...delay(320) }}>{LABEL_BOTTOM_RIGHT}</OnLine>
      </div>
      <div aria-hidden="true" className="relative order-6 h-20 md:hidden">
        <span className="wk-grow-y wk-from-bottom absolute top-px bottom-0 left-1/2 w-px bg-ink-2" style={delay(240)} />
        <Head className="top-0 left-1/2 -ml-1 -rotate-90" style={delay(660)} />
        <OnLine style={{ left: "50%", top: "50%", ...delay(440) }}>{LABEL_BOTTOM_LEFT}</OnLine>
      </div>
    </Drawn>
  );
}
