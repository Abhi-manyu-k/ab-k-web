import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { SheetHeader } from "@/components/ui/SheetHeader";
import { getPublishedWork } from "@/lib/work";

/** Home §05 — the research projects that test the staircase, one entry per published sheet. */
export async function WorkSection() {
  const work = await getPublishedWork();
  if (work.length === 0) return null;

  return (
    <section data-xray="Work" className="scroll-mt-14 py-28 lg:py-44">
      <Container>
        <SheetHeader
          sheet="05"
          label="Work"
          title={
            <>
              <span className="phrase">Testing the</span> <em>staircase.</em>
            </>
          }
          intro="The framework says what each level of autonomy needs. Three research projects measure the rest: how agents fail on a ticket, what happens when those failures enter fleet memory, and what each level is worth."
        />

        {/* No boxes: each entry hangs from a hairline and lands in turn. */}
        <div className="mt-20 grid gap-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-12">
          {work.map((w, i) => {
            const lead = w.metrics[w.lead];
            return (
              <Reveal stagger delay={i * 120} key={w.slug} className="h-full">
                <Link href={`/work/${w.slug}`} className="group flex h-full flex-col border-t rule pt-6">
                  <span className="flex justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                    <span>{w.number}</span>
                    <span>{w.kind}</span>
                  </span>
                  <h3 className="serif mt-10 text-2xl text-ink lg:text-3xl">{w.name}</h3>
                  <p className="mt-4 max-w-md text-ink-2">{w.abstract}</p>
                  {lead && (
                    <div className="mt-auto pt-12">
                      <p className="display text-6xl text-ink lg:text-7xl">
                        <CountUp value={lead.value} />
                      </p>
                      <p className="mt-3 max-w-xs text-sm text-muted lg:min-h-[4.25rem]">{lead.label}</p>
                    </div>
                  )}
                  <span className="note mt-10 inline-flex items-center gap-2 !text-ink">
                    Read the sheet
                    <ArrowRight
                      className="h-3 w-3 transition-transform duration-(--dur-1) ease-(--ease-snap) motion-safe:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-14">
          <Link href="/work" className="note link inline-flex items-center gap-2 !text-ink">
            All work <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}
