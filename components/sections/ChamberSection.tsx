"use client";

import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

const bolts = Array.from({ length: 16 }, (_, i) => i * 22.5);
const projection = "matrix(.866 .46 -.866 .46 0 0)";

/** Each circular plate is projected onto the same plane. The rims join its
 * front semicircle to the corresponding edge one thickness below. */
function Flange({ depth }: { depth: number }) {
  return (
    <>
      <path d={`M-156 0 v${depth} a156 83 0 0 0 312 0 v-${depth}Z`} fill="var(--color-paper-3)" />
      <ellipse rx="156" ry="83" fill="var(--color-paper)" />
      <g transform={projection}>
        <circle r="124" />
        <circle r="106" strokeWidth="0.7" />
        {bolts.map((angle) => (
          <g key={angle} transform={`rotate(${angle}) translate(116 0)`}>
            <circle r="4" />
            <circle r="1.8" />
          </g>
        ))}
      </g>
      <path d={`M-156 ${depth - 5} a156 83 0 0 0 312 0`} strokeWidth=".6" />
    </>
  );
}

function ChamberDrawing() {
  return (
    <svg viewBox="0 0 560 560" className="chamber-drawing block w-full font-mono" role="img"
      aria-label="Illustrative exploded view of process module three. The chamber lid lifts above a test wafer and a zoned heater.">
      <defs>
        <pattern id="pm-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="var(--color-line)" strokeWidth=".8" />
        </pattern>
        <pattern id="pm-dies" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect x="1" y="1" width="14" height="14" fill="var(--color-paper-2)" stroke="currentColor" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="560" height="560" fill="url(#pm-grid)" />
      <g transform="translate(280 278)" fill="none" stroke="currentColor" strokeLinejoin="round">
        <g stroke="var(--color-muted)" strokeDasharray="9 3 2 3" strokeWidth=".8">
          <path d="M0 -268V270M-220 0H220" />
          <path className="chamber-leaders" d="M-142 -165V154 M142 -165V154 M0 -238V100 M0 -86V233" />
        </g>

        <g className="chamber-base">
          <Flange depth={32} />
          <g transform={projection}>
            <circle r="99" strokeWidth="2" />
            {[95, 88, 81, 74, 67, 60, 53, 46, 39, 32, 25, 18].map((r) => (
              <circle key={r} r={r} stroke="var(--color-signal)" strokeWidth="2.4" strokeDasharray="95 5" pathLength="100" />
            ))}
            {[0, 120, 240].map((a) => (
              <circle key={a} transform={`rotate(${a})`} cx="60" r="7" fill="var(--color-paper)" />
            ))}
          </g>
          <path d="M95 66v26l24 12 20-10V73l-24-11Z" fill="var(--color-paper)" />
          <path d="M95 66l24 12 20-5M119 78v26" />
          <path d="M104 80v8m6-5v8" stroke="var(--color-signal)" strokeWidth="3" />
        </g>

        <g transform={projection}>
          <circle r="93" fill="var(--color-paper)" />
          <circle r="91" fill="url(#pm-dies)" />
          <path d="M-10 92l10-6 10 6" fill="var(--color-paper)" />
        </g>

        <g className="chamber-lid">
          <Flange depth={18} />
          <path d="M-115 0v-12a115 61 0 0 1 230 0V0a115 61 0 0 1-230 0Z" fill="var(--color-paper-3)" />
          <ellipse cy="-12" rx="115" ry="61" fill="var(--color-paper)" />
          <g transform={`translate(0 -12) ${projection}`}>
            <circle r="84" />
            {bolts.map((a) => <path key={a} transform={`rotate(${a})`} d="M36 0h48" strokeWidth=".7" />)}
          </g>
          <path d="M-45 -12v-38a45 24 0 0 1 90 0v38a45 24 0 0 1-90 0Z" fill="var(--color-paper)" />
          <ellipse cy="-50" rx="45" ry="24" fill="var(--color-paper-2)" />
          <ellipse cy="-50" rx="32" ry="17" />
          <path d="M-45 -43a45 24 0 0 0 90 0" />
        </g>

        <g className="chamber-leaders">
          {[
            { x: 118, y: -166, dx: 68, dy: -58, label: "01 / LID" },
            { x: -67, y: -22, dx: -105, dy: -52, label: "02 / WAFER" },
            { x: 72, y: 170, dx: 109, dy: -98, label: "03 / HEATER", accent: true },
          ].map(({ x, y, dx, dy, label, accent }) => (
            <g key={label} transform={`translate(${x} ${y})`} color={accent ? "var(--color-signal-ink)" : undefined}>
              <circle r="3" fill="currentColor" />
              <path d={`M0 0l${dx} ${dy}H${Math.sign(dx) * 258 - x}`} />
              <text x={Math.sign(dx) * 258 - x} y={dy - 9} fontSize="15" textAnchor={dx > 0 ? "end" : "start"} fill="currentColor" stroke="none">{label}</text>
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

export function ChamberSection() {
  const [assembled, setAssembled] = useState<boolean | undefined>(undefined);
  return (
    <section data-xray="Process module" aria-labelledby="chamber-title" className="py-12 lg:py-20">
      <Container className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="note"><span className="text-signal">●</span> Detail A &nbsp; / &nbsp; Process module 03</p>
          <h2 id="chamber-title" className="display mt-7 text-5xl sm:text-7xl lg:text-[clamp(4rem,6.3vw,6rem)]">
            What does <br /><em>+4.2 K</em> mean?
          </h2>
          <p className="lead mt-7 max-w-lg">The temperature reading is high. Is the chamber too hot, or has the sensor drifted?</p>
          <dl className="mt-10 max-w-lg">
            {[
              ["Signal", "The sensor reads 4.2 K above the recipe in heater zone 2."],
              ["Agent", "The agent suspects thermocouple drift and proposes an offset and a test wafer."],
              ["Sign-off", "You decide whether to test the correction or ask for another plan."],
            ].map(([label, copy]) => (
              <div key={label} className="grid grid-cols-[5.5rem_1fr] gap-3 border-t rule py-4">
                <dt className="note pt-1">{label}</dt>
                <dd className="text-ink-2">{copy}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Reveal as="figure" variant="none" className="chamber mx-auto w-full max-w-[38rem]" data-assembled={assembled}>
          <ChamberDrawing />
          <figcaption className="flex items-center justify-between gap-3 border-t rule pt-3">
            <span className="note">PM3 · schematic</span>
            <button type="button" className="btn btn-line min-w-36" onClick={() => setAssembled(!assembled)}>
              {assembled ? "Explode view" : "Assemble"}
            </button>
          </figcaption>
        </Reveal>
      </Container>
    </section>
  );
}
