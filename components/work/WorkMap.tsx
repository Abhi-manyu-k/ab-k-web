import Link from "next/link";
import { Drawn } from "@/components/work/Drawn";
import { Label, OpenArrow, delay } from "@/components/work/svg";
import { framework } from "@/lib/content";
import { cn } from "@/lib/utils";

/*
 * /work hero drawing: an orthographic assembly diagram of how the four pieces feed each other.
 * ABK-AL and the fleet-lab → fleet-memory chain feed The Autonomy Dividend; the ● on P-02 (the assembly's
 * output) is the drawing's one signal mark.
 *
 * Two container-query layouts (work.css, `.wk-cq`): wide (520 × 236) where the hero right column is ≥ 520px,
 * narrow (320 × 230) below, keeping every mono label ≥ 9px and keeping the hero compact so the project
 * register begins above the fold on desktop. Every node is a clickable link to its sheet.
 */

interface NodeSpec {
  id: string;
  href: string;
  kind: string;
  titleLines: string[];
  sub: string;
  output?: boolean;
}

const NODES: Record<"framework" | "fleet" | "memory" | "dividend", NodeSpec> = {
  framework: {
    id: "framework",
    href: "/framework",
    kind: "Framework",
    titleLines: [`${framework.code} v${framework.version}`],
    sub: "Levels & caps",
  },
  fleet: {
    id: "fleet",
    href: "/work/fleet-lab",
    kind: "P-01 · Benchmark",
    titleLines: ["fleet-lab"],
    sub: "Planted faults",
  },
  memory: {
    id: "memory",
    href: "/work/fleet-memory",
    kind: "P-03 · Archive",
    titleLines: ["fleet-memory"],
    sub: "Inherited misses",
  },
  dividend: {
    id: "dividend",
    href: "/work/autonomy-dividend",
    kind: "P-02 · Simulation",
    titleLines: ["The Autonomy", "Dividend"],
    sub: "Value & tail risk",
    output: true,
  },
};

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function SvgNode({ node, box, drawDelay }: { node: NodeSpec; box: Box; drawDelay: number }) {
  const { x, y, w, h } = box;
  const twoLineTitle = node.titleLines.length > 1;
  return (
    <Link href={node.href} className="group focus:outline-none">
      <g>
        {/* Hit area & border */}
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          fill="var(--color-paper)"
          stroke="var(--color-line-strong)"
          strokeWidth="1"
          pathLength={1}
          className="wk-draw transition-[stroke] duration-150 group-hover:stroke-ink group-focus-visible:stroke-signal"
          style={delay(drawDelay)}
        />
        <g className="wk-fade" style={delay(drawDelay + 140)}>
          {/* Kind eyebrow (P-02 carries the drawing's sole signal dot) */}
          <Label x={x + 10} y={y + 18} tone="muted">
            {node.output && <tspan fill="var(--color-signal)">● </tspan>}
            {node.kind}
          </Label>

          {/* Serif project title */}
          {node.titleLines.map((line, i) => (
            <text
              key={line}
              x={x + 10}
              y={y + (twoLineTitle ? 38 + i * 16 : 41)}
              fill="var(--color-ink)"
              className="serif"
              style={{ fontSize: 14, letterSpacing: "-0.02em" }}
            >
              {line}
            </text>
          ))}

          {/* Quiet role caption */}
          <Label x={x + 10} y={y + h - 11} tone="faint">
            {node.sub}
          </Label>
        </g>
      </g>
    </Link>
  );
}

function WideDrawing({ className }: { className?: string }) {
  const id = "wm-w";
  const fw: Box = { x: 2, y: 14, w: 136, h: 74 };
  const fl: Box = { x: 2, y: 144, w: 136, h: 74 };
  const fm: Box = { x: 190, y: 144, w: 136, h: 74 };
  const ad: Box = { x: 374, y: 68, w: 144, h: 92 };

  const fwMidY = fw.y + fw.h / 2; // 51
  const row2MidY = fl.y + fl.h / 2; // 181
  const adTopInY = ad.y + 34; // 102
  const adBotInY = ad.y + 58; // 126
  const elbowX = 350;

  const draw = (ms: number, dur = 360) => ({
    pathLength: 1,
    className: "wk-draw",
    style: { ...delay(ms), ["--wk-dur" as string]: `${dur}ms` },
  });

  return (
    <svg
      viewBox="0 0 520 232"
      width="100%"
      className={cn("block h-auto", className)}
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
    >
      <title id={`${id}-title`}>How the four pieces fit together</title>
      <desc id={`${id}-desc`}>
        Assembly diagram. ABK-AL v1.0 sets autonomy levels L0 to L4 and feeds The Autonomy Dividend. Below, fleet-lab
        feeds missed faults into fleet-memory, which feeds memory-shifted error regimes into The Autonomy Dividend.
      </desc>
      <defs>
        <OpenArrow id={`${id}-arrow`} color="var(--color-ink-2)" />
      </defs>

      {/* Orthogonal connectors */}
      <g fill="none" stroke="var(--color-ink-2)" strokeWidth="1">
        {/* ABK-AL → The Autonomy Dividend */}
        <path
          d={`M${fw.x + fw.w} ${fwMidY}H${elbowX}V${adTopInY}H${ad.x - 2}`}
          markerEnd={`url(#${id}-arrow)`}
          {...draw(220, 560)}
        />
        {/* fleet-lab → fleet-memory */}
        <path
          d={`M${fl.x + fl.w} ${row2MidY}H${fm.x - 2}`}
          markerEnd={`url(#${id}-arrow)`}
          {...draw(300, 320)}
        />
        {/* fleet-memory → The Autonomy Dividend */}
        <path
          d={`M${fm.x + fm.w} ${row2MidY}H${elbowX}V${adBotInY}H${ad.x - 2}`}
          markerEnd={`url(#${id}-arrow)`}
          {...draw(520, 440)}
        />
      </g>

      {/* Connector labels */}
      <Label x={244} y={fwMidY - 9} textAnchor="middle" tone="muted" fadeAt={520}>
        Levels L0–L4 · action caps
      </Label>
      <Label x={164} y={row2MidY - 9} textAnchor="middle" tone="muted" fadeAt={480}>
        Traces
      </Label>
      <Label x={elbowX + 6} y={row2MidY + 14} textAnchor="start" tone="muted" fadeAt={740}>
        Error regimes
      </Label>

      {/* Nodes */}
      <SvgNode node={NODES.framework} box={fw} drawDelay={0} />
      <SvgNode node={NODES.fleet} box={fl} drawDelay={80} />
      <SvgNode node={NODES.memory} box={fm} drawDelay={160} />
      <SvgNode node={NODES.dividend} box={ad} drawDelay={240} />
    </svg>
  );
}

function NarrowDrawing({ className }: { className?: string }) {
  const id = "wm-n";
  const fw: Box = { x: 2, y: 10, w: 128, h: 72 };
  const ad: Box = { x: 178, y: 10, w: 140, h: 82 };
  const fl: Box = { x: 2, y: 146, w: 128, h: 72 };
  const fm: Box = { x: 178, y: 146, w: 140, h: 72 };

  const draw = (ms: number, dur = 360) => ({
    pathLength: 1,
    className: "wk-draw",
    style: { ...delay(ms), ["--wk-dur" as string]: `${dur}ms` },
  });

  return (
    <svg
      viewBox="0 0 320 228"
      width="100%"
      className={cn("block h-auto", className)}
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
    >
      <title id={`${id}-title`}>How the four pieces fit together</title>
      <desc id={`${id}-desc`}>
        Assembly diagram. ABK-AL v1.0 feeds levels L0 to L4 into The Autonomy Dividend. Below, fleet-lab feeds
        fleet-memory, which feeds error regimes upward into The Autonomy Dividend.
      </desc>
      <defs>
        <OpenArrow id={`${id}-arrow`} color="var(--color-ink-2)" />
      </defs>

      <g fill="none" stroke="var(--color-ink-2)" strokeWidth="1">
        {/* ABK-AL → Dividend */}
        <path d={`M${fw.x + fw.w} 46H${ad.x - 2}`} markerEnd={`url(#${id}-arrow)`} {...draw(220, 320)} />
        {/* fleet-lab → fleet-memory */}
        <path d={`M${fl.x + fl.w} 182H${fm.x - 2}`} markerEnd={`url(#${id}-arrow)`} {...draw(300, 320)} />
        {/* fleet-memory ↑ Dividend */}
        <path d={`M248 ${fm.y}V${ad.y + ad.h + 2}`} markerEnd={`url(#${id}-arrow)`} {...draw(480, 340)} />
      </g>

      <Label x={154} y={38} textAnchor="middle" tone="muted" fadeAt={420}>
        L0–L4
      </Label>
      <Label x={154} y={174} textAnchor="middle" tone="muted" fadeAt={480}>
        Traces
      </Label>
      <Label x={238} y={122} textAnchor="end" tone="muted" fadeAt={660}>
        Error regimes
      </Label>

      <SvgNode node={NODES.framework} box={fw} drawDelay={0} />
      <SvgNode node={NODES.dividend} box={ad} drawDelay={120} />
      <SvgNode node={NODES.fleet} box={fl} drawDelay={180} />
      <SvgNode node={NODES.memory} box={fm} drawDelay={240} />
    </svg>
  );
}

export function WorkMap({ className }: { className?: string }) {
  return (
    <Drawn data-xray="Figure" className={cn("wk wk-cq wm", className)}>
      <WideDrawing className="wk-wide max-w-[37.5rem]" />
      <NarrowDrawing className="wk-narrow max-w-[26rem]" />
    </Drawn>
  );
}
