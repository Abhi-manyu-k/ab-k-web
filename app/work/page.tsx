import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { CTASection } from "@/components/sections/CTASection";
import { WorkMap } from "@/components/work/WorkMap";
import { pageMetadata } from "@/lib/metadata";
import { getVisibleWork, isPublished } from "@/lib/work";

export const metadata = pageMetadata({
  title: "Work",
  description:
    "Research projects by Abhimanyu Kanwar: fleet-lab, a benchmark of AI diagnosis agents; fleet-memory, an archive study of inherited ticket closures; and The Autonomy Dividend, a simulation of what each level of agent autonomy is worth.",
  path: "/work",
});

export default async function WorkPage() {
  const work = await getVisibleWork();

  return (
    <>
      <PageHero
        sheet="07"
        eyebrow="Work"
        title={
          <>
            Testing AI agents on <em>simulated fleets.</em>
          </>
        }
        description="Three studies of autonomous capital-equipment service where the ground truth is known: whether agents catch a planted fault, what happens when missed faults enter the ticket archive, and what each level of autonomy is worth under a service contract."
        figure={<WorkMap />}
      />

      <section className="pt-6 pb-20 lg:pt-8 lg:pb-28">
        <Container>
          {/* The header rule holds still; P-01 lands immediately above the fold without waiting for scroll. */}
          <div className="hidden grid-cols-[6rem_1fr_10rem_14rem] border-b rule-ink font-mono text-[10px] uppercase tracking-[0.08em] text-muted md:grid">
            <span className="px-4 py-2">No.</span>
            <span className="px-4 py-2">Project</span>
            <span className="px-4 py-2">Kind</span>
            <span className="px-4 py-2">Status</span>
          </div>

          <ol>
            {work.map((w) => (
              <li key={w.slug} className="border-b rule">
                <Link
                  href={`/work/${w.slug}`}
                  className="row-hover grid grid-cols-[5rem_1fr] py-8 md:grid-cols-[6rem_1fr_10rem_14rem]"
                >
                  <span className="px-4 font-mono text-[11px] text-muted">{w.number}</span>
                  <span className="px-4">
                    <span className="serif block text-2xl lg:text-3xl">{w.name}</span>
                    <span className="mt-2 block text-sm text-muted">{w.abstract}</span>
                    {!isPublished(w) && (
                      <span className="mt-3 inline-block border border-signal px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-signal">
                        Draft · not public
                      </span>
                    )}
                    <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.08em] text-muted md:hidden">
                      {w.kind} · {w.state}
                    </span>
                  </span>
                  <span className="hidden px-4 font-mono text-[11px] text-ink-2 md:block">{w.kind}</span>
                  <span className="hidden px-4 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 md:block">
                    {w.state}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <CTASection />
    </>
  );
}
