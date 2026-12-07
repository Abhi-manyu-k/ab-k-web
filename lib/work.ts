import fs from "node:fs";
import path from "node:path";
import type { ComponentType } from "react";
import { showDrafts } from "@/lib/writing";

export type WorkStatus = "Draft" | "Published";

export interface WorkMeta {
  number: string; // "P-01"
  name: string; // "fleet-lab"
  /** Plain part, italic part → <>{h[0]} <em>{h[1]}</em></> */
  headline: [string, string];
  abstract: string;
  /** Optional one-sentence finding shown on the /work register and homepage cards. */
  finding?: string;
  /** Concise scope note that makes the lead finding interpretable. */
  scope?: string;
  /** Reading order on /work (falls back to `number` if unset). */
  order?: number;
  kind: string; // "Benchmark"
  status: WorkStatus;
  /** ISO date (YYYY-MM-DD). */
  started: string;
  /** ISO date (YYYY-MM-DD). */
  updated: string;
  /** One-line project state. */
  state: string;
  /** Exactly three. */
  metrics: { value: string; label: string }[];
  /** Index into `metrics`, shown on the home page. */
  lead: number;
  stack: string[];
  /** Slug of the other project. */
  related: string | null;
  /** Optional public repository URL (renders a direct GitHub link instead of "On request"). */
  repo?: string;
}

export interface Work extends WorkMeta {
  slug: string;
  Content: ComponentType;
}

const DIR = path.join(process.cwd(), "content", "work");

/** Same rule as the essays (see lib/writing.ts): drafts only in development or with SHOW_DRAFTS=true, always noindex. */
export { showDrafts };

export const isPublished = (w: Pick<WorkMeta, "status">) => w.status === "Published";

/** `2026-11-14` → `14.11.2026`, as on the writing pages. */
export const fmt = (d: string) => d.split("-").reverse().join(".");

async function load(slug: string): Promise<Work> {
  const mod = (await import(`@/content/work/${slug}.mdx`)) as { default: ComponentType; metadata: WorkMeta };
  return { slug, ...mod.metadata, Content: mod.default };
}

/** All project sheets, including drafts, by number. */
export async function getAllWork(): Promise<Work[]> {
  const slugs = fs
    .readdirSync(DIR)
    // Skip iCloud conflict copies ("fleet-lab 2.mdx"): a space never appears in a real slug.
    .filter((f) => f.endsWith(".mdx") && !f.includes(" "))
    .map((f) => f.replace(/\.mdx$/, ""));
  const work = await Promise.all(slugs.map(load));
  return work.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.number.localeCompare(b.number));
}

/** Project sheets that may be rendered in this build. */
export async function getVisibleWork(): Promise<Work[]> {
  return (await getAllWork()).filter((w) => isPublished(w) || showDrafts);
}

export async function getPublishedWork(): Promise<Work[]> {
  return (await getAllWork()).filter(isPublished);
}
