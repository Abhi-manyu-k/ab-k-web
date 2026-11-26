import type { ReactNode } from "react";
import { Drawn } from "@/components/work/Drawn";
import { cn } from "@/lib/utils";

interface FigureProps {
  n: string;
  title: string;
  caption: string;
  children: ReactNode;
  /** Break out of the text column at lg (≈ 864px). */
  wide?: boolean;
}

/*
 * A numbered figure in a work sheet. Its header rule is drawn left → right as it enters view (work.css), like the
 * sheet header's rule. Margins: work.css beats `.prose-sheet > * + *`.
 */
export function Figure({ n, title, caption, children, wide = true }: FigureProps) {
  return (
    <Drawn as="figure" data-xray="Figure" className={cn("work-figure wk-fig my-14 lg:my-20", wide && "lg:-mx-24")}>
      <div className="relative mb-8 border-b border-transparent pb-3">
        <p className="note !text-ink">
          <span className="text-signal">Fig. {n}</span> — {title}
        </p>
        <span aria-hidden="true" className="sheet-rule wk-fig-rule bg-line" />
      </div>
      {children}
      <figcaption className="mt-6 max-w-2xl text-[13px] leading-relaxed text-muted">{caption}</figcaption>
    </Drawn>
  );
}
