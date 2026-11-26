import type { CSSProperties, SVGProps } from "react";
import { cn } from "@/lib/utils";

/* Shared drawing vocabulary for the work figures: mono labels, entrance delays, arrowheads. */

export type Tone = "ink" | "ink-2" | "muted" | "faint" | "signal";

export const TONE: Record<Tone, string> = {
  ink: "var(--color-ink)",
  "ink-2": "var(--color-ink-2)",
  muted: "var(--color-muted)",
  faint: "var(--color-faint)",
  // Small orange text uses the text tone, as .text-signal does.
  signal: "var(--color-signal-ink)",
};

/** Entrance delay for an element of a `.wk` figure (read by app/styles/work.css). */
export const delay = (ms: number) => ({ "--d": `${Math.round(ms)}ms` }) as CSSProperties;

type LabelProps = Omit<SVGProps<SVGTextElement>, "fontSize" | "d"> & {
  size?: number;
  tone?: Tone;
  /** Uppercase with 0.08em tracking (drawing labels). Off for plain numbers. */
  caps?: boolean;
  /** A paper-coloured outline that breaks any line running behind the text, like dimension text. */
  halo?: boolean;
  /** Entrance delay in ms: the label fades in on its own. */
  fadeAt?: number;
};

/** A mono label in an SVG. Sizes are user units: the figures keep their text at ≥ 9px wherever they are shown. */
export function Label({ size = 9, tone = "muted", caps = true, halo = false, fadeAt, className, style, children, ...rest }: LabelProps) {
  return (
    <text
      fill={TONE[tone]}
      className={cn("font-mono", caps && "uppercase", halo && "wk-halo", fadeAt !== undefined && "wk-fade", className)}
      style={{
        fontSize: size,
        letterSpacing: caps ? "0.08em" : "0.02em",
        ...(fadeAt !== undefined ? delay(fadeAt) : null),
        ...style,
      }}
      {...rest}
    >
      {children}
    </text>
  );
}

/**
 * An open arrowhead (flow arrows) as a marker, in user-space pixels whatever the stroke width.
 * `gap` stops the tip that many pixels short of the end of the line (so it lands on a marker's edge).
 */
export function OpenArrow({ id, color, gap = 0 }: { id: string; color: string; gap?: number }) {
  return (
    <marker
      id={id}
      viewBox="0 0 8 8"
      refX={7 + gap}
      refY="4"
      markerWidth="8"
      markerHeight="8"
      markerUnits="userSpaceOnUse"
      orient="auto"
      overflow="visible"
    >
      <path d="M1 1L7 4L1 7" fill="none" stroke={color} strokeWidth="1" strokeLinecap="square" />
    </marker>
  );
}

/** A filled arrowhead (dimension lines), pointing both ways when used as marker-start and marker-end. */
export function DimArrow({ id, color }: { id: string; color: string }) {
  return (
    <marker
      id={id}
      viewBox="0 0 10 10"
      refX="10"
      refY="5"
      markerWidth="7"
      markerHeight="7"
      markerUnits="userSpaceOnUse"
      orient="auto-start-reverse"
      overflow="visible"
    >
      <path d="M0 2L10 5L0 8z" fill={color} />
    </marker>
  );
}
