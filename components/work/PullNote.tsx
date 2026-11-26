import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";

/** A finding set large in the margin of a work sheet: a mono label, then one serif italic line. */
export function PullNote({ label = "Finding", children }: { label?: string; children: ReactNode }) {
  return (
    <Reveal data-xray="Pull note" className="work-pull my-14 border-t rule pt-6 lg:-mx-12 lg:my-20">
      <p className="note text-signal">{label}</p>
      <p className="serif mt-4 text-3xl italic leading-[1.15] text-ink lg:text-[2.5rem]">{children}</p>
    </Reveal>
  );
}
