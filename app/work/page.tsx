import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SplitWords } from "@/components/ui/SplitWords";
import { CTASection } from "@/components/sections/CTASection";
import { WorkMap } from "@/components/work/WorkMap";
import { pageMetadata } from "@/lib/metadata";
import { getVisibleWork, isPublished } from "@/lib/work";

export const metadata = pageMetadata({
  title: "Work",
  description:
    "Simulated semiconductor-equipment studies by Abhimanyu Kanwar: fleet-lab, fleet-memory, and The Autonomy Dividend — following a missed fault from first diagnosis into the ticket archive and the service contract.",
  path: "/work",
});

export default async function WorkPage() {
  const work = await getVisibleWork();

  return (
    <>
      {/* Scoped /work hero: tighter top rhythm so the first study and its finding sit in the opening viewport
          at both 1440×900 and 390×844. On desktop the assembly map sits beside the intro; on mobile it sits
          after the register so readers meet the studies before decoding the map. */}
      <section data-xray="Page hero" className="pt-20 pb-4 sm:pt-24 lg:pb-6">
        <Container>
          <div className="relative flex items-baseline gap-4 border-b border-transparent pb-2.5">
            <span className="note ph-eyebrow !text-ink">
              <span className="text-signal">●</span> Work
            </span>
            <span aria-hidden="true" className="sheet-rule ph-rule bg-ink" />
          </div>

          <div className="pt-8 lg:pt-12">
            <h1 className="display ph-title max-w-5xl text-[2.75rem] sm:text-6xl lg:text-[5.25rem]">
              <SplitWords>
                <>
                  Testing AI agents on <em>simulated fleets.</em>
                </>
              </SplitWords>
            </h1>

            <div className="grid lg:grid-cols-2 lg:items-start lg:gap-x-14">
              <p className="lead ph-description mt-5 max-w-xl lg:mt-7">
                I plant faults in simulated semiconductor equipment and watch how service agents respond. These
                studies follow what happens to a missed fault, from the first diagnosis to the next service ticket
                and ultimately to the service contract.
              </p>
              <div className="ph-children hidden lg:mt-4 lg:block">
                <WorkMap />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="pt-4 pb-16 lg:pt-6 lg:pb-24">
        <Container>
          {/* Ruled register header (desktop) */}
          <div className="hidden grid-cols-[5rem_minmax(0,1fr)_9rem_13rem_1.5rem] border-b rule-ink font-mono text-[10px] uppercase tracking-[0.08em] text-muted md:grid">
            <span className="px-3 py-2">No.</span>
            <span className="px-4 py-2">Study &amp; key finding</span>
            <span className="px-3 py-2">Kind</span>
            <span className="px-3 py-2">Status</span>
            <span aria-hidden="true" />
          </div>

          <ol className="border-t rule-ink md:border-t-0">
            {work.map((w) => (
              <li key={w.slug} className="border-b rule">
                <Link
                  href={`/work/${w.slug}`}
                  className="row-hover group block py-6 focus-visible:outline focus-visible:outline-[1.5px] focus-visible:-outline-offset-2 focus-visible:outline-signal md:grid md:grid-cols-[5rem_minmax(0,1fr)_9rem_13rem_1.5rem] md:items-start md:py-7"
                >
                  {/* Desktop P-number column */}
                  <span className="hidden px-3 pt-1 font-mono text-[11px] text-muted md:block">{w.number}</span>

                  {/* Main content column (full width on mobile, no 80px left gutter) */}
                  <span className="block md:px-4">
                    {/* Mobile eyebrow: number · kind + edge arrow */}
                    <span className="mb-2 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.08em] text-muted md:hidden">
                      <span>
                        {w.number} · {w.kind}
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-ink-2 transition-transform duration-(--dur-1) ease-(--ease-snap) motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>

                    <span className="serif block text-2xl text-ink lg:text-3xl">{w.name}</span>
                    <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-ink-2">
                      {w.finding ?? w.abstract}
                    </span>
                    {w.scope && (
                      <span className="mt-2 block font-mono text-[10px] tracking-[0.04em] text-muted">
                        {w.scope}
                      </span>
                    )}
                    {!isPublished(w) && (
                      <span className="mt-3 inline-block border border-signal px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-signal">
                        Draft · not public
                      </span>
                    )}
                    <span className="mt-2.5 block font-mono text-[10px] uppercase tracking-[0.08em] text-muted md:hidden">
                      {w.state}
                    </span>
                  </span>

                  {/* Desktop kind, status, and right-edge arrow */}
                  <span className="hidden px-3 pt-1 font-mono text-[11px] text-ink-2 md:block">{w.kind}</span>
                  <span className="hidden px-3 pt-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 md:block">
                    {w.state}
                  </span>
                  <span className="hidden justify-end pt-1.5 pr-1 md:flex" aria-hidden="true">
                    <ArrowRight className="h-3.5 w-3.5 text-muted transition-transform duration-(--dur-1) ease-(--ease-snap) group-hover:text-ink group-focus-visible:text-ink motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>

          {/* Mobile map: placed after the project list so readers meet the studies first */}
          <div className="mt-14 lg:hidden">
            <h2 className="note mb-4 !text-ink">How the studies connect</h2>
            <WorkMap />
          </div>
        </Container>
      </section>

      <CTASection />
    </>
  );
}
