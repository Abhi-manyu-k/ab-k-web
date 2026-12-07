import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { SheetSwitch } from "@/components/ui/SheetSwitch";
import { CTASection } from "@/components/sections/CTASection";
import { DividendDrawing } from "@/components/work/DividendDrawing";
import { FleetDrawing } from "@/components/work/FleetDrawing";
import { MemoryDrawing } from "@/components/work/MemoryDrawing";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/lib/site";
import { fmt, getVisibleWork, isPublished } from "@/lib/work";

export const dynamicParams = false;

/** Placeholder param so the static export builds while nothing is published yet; it renders a 404. */
const EMPTY = "_none";

export async function generateStaticParams() {
  const work = await getVisibleWork();
  return work.length ? work.map((w) => ({ slug: w.slug })) : [{ slug: EMPTY }];
}

async function getWork(slug: string) {
  return (await getVisibleWork()).find((w) => w.slug === slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const work = await getWork(slug);
  if (!work) return { robots: { index: false, follow: false } };
  return pageMetadata({
    title: work.name,
    description: work.abstract,
    path: `/work/${work.slug}`,
    type: "article",
    // Drafts are never indexed, even when SHOW_DRAFTS renders them on a preview.
    noindex: !isPublished(work),
  });
}

/** The hero drawing for each sheet; any other slug has none. */
const heroFigures: Record<string, ReactNode> = {
  "fleet-lab": <FleetDrawing />,
  "autonomy-dividend": <DividendDrawing />,
  "fleet-memory": <MemoryDrawing />,
};

export default async function WorkSheetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const visible = await getVisibleWork();
  const work = visible.find((w) => w.slug === slug);
  if (!work) notFound();

  const { Content } = work;
  const draft = !isPublished(work);
  const related = work.related ? visible.find((w) => w.slug === work.related) : undefined;

  const jsonLd = draft
    ? null
    : {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: work.name,
        headline: work.headline.join(" "),
        abstract: work.abstract,
        dateCreated: work.started,
        dateModified: work.updated,
        author: { "@type": "Person", name: siteConfig.author, url: `${siteConfig.url}/about` },
        url: `${siteConfig.url}/work/${work.slug}`,
      };

  const titleBlock: [string, ReactNode][] = [
    ["No.", work.number],
    ["Project", work.name],
    ["Started", fmt(work.started)],
    ["Updated", fmt(work.updated)],
    [
      "Code",
      work.repo ? (
        <a key="code" href={work.repo} target="_blank" rel="noopener noreferrer" className="link">
          GitHub ↗
        </a>
      ) : (
        <Link key="code" href="/contact" className="link">
          On request
        </Link>
      ),
    ],
  ];

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <PageHero
        sheet={work.number}
        eyebrow={`Work · ${work.kind}`}
        title={
          <>
            {work.headline[0]} <em>{work.headline[1]}</em>
          </>
        }
        description={work.abstract}
        figure={heroFigures[work.slug]}
      >
        {work.scope && (
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">{work.scope}</p>
        )}
        <dl className="mt-8 flex flex-wrap font-mono text-[10px] uppercase tracking-[0.08em] sm:inline-flex">
          {titleBlock.map(([k, v]) => (
            <div key={k} className="rule border-l px-4 py-2.5 first:border-l-0 first:pl-0">
              <dt className="text-muted">{k}</dt>
              <dd className="mt-0.5 text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-2">
          <span className="text-signal" aria-hidden="true">
            ●
          </span>{" "}
          {work.state}
        </p>
        <div className="mt-6">
          <SheetSwitch />
        </div>
      </PageHero>

      {/* Cell lines hold still; each metric's ink lands, one after another. */}
      <section className="pt-8 pb-4">
        <Container>
          <ul className="grid border-t rule sm:grid-cols-3">
            {work.metrics.map((m, i) => (
              <Reveal
                as="li"
                stagger
                delay={i * 120}
                key={m.label}
                className="border-b rule py-8 sm:border-b-0 sm:border-r sm:px-8 sm:first:pl-0 sm:last:border-r-0"
              >
                <p className="display text-6xl text-ink tabular-nums lg:text-7xl">{m.value}</p>
                <p className="mt-4 max-w-xs text-sm text-muted">{m.label}</p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-16 lg:py-24">
        <Container>
          <article className="prose-sheet mx-auto max-w-2xl">
            {draft && (
              <p className="mb-10 -rotate-2 inline-block border-2 border-signal px-4 py-2 font-mono text-sm uppercase tracking-[0.14em] text-signal">
                Draft — not for release
              </p>
            )}
            <Content />
          </article>

          <div className="mx-auto mt-16 max-w-2xl">
            <dl>
              <div className="grid gap-y-1 border-t rule py-4 sm:grid-cols-[8rem_1fr]">
                <dt className="note">Stack</dt>
                <dd className="font-mono text-[11px] leading-relaxed text-ink-2">{work.stack.join(" · ")}</dd>
              </div>
              <div className="grid gap-y-1 border-t rule py-4 sm:grid-cols-[8rem_1fr]">
                <dt className="note">Code</dt>
                <dd className="text-sm text-ink-2">
                  {work.repo ? (
                    <>
                      Open source on{" "}
                      <a href={work.repo} target="_blank" rel="noopener noreferrer" className="link">
                        GitHub ↗
                      </a>
                    </>
                  ) : (
                    <>
                      Private for now. Available on request:{" "}
                      <Link href="/contact" className="link">
                        get in touch
                      </Link>
                    </>
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-10 flex flex-wrap justify-between gap-4 border-t rule pt-6">
              <Link href="/work" className="note link !text-ink">
                ← All work
              </Link>
              {related && (
                <Link href={`/work/${related.slug}`} className="note link !text-ink">
                  Related: {related.name} →
                </Link>
              )}
            </div>
          </div>
        </Container>
      </section>

      <CTASection />
    </>
  );
}
