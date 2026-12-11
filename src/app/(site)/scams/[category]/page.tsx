import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getScenarios } from "../../../../lib/content";
import { CATEGORY_INTROS, categoryLabel, flagTip } from "../../../../lib/labels";
import { ScenarioList } from "../../../../components/ScenarioList";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories().map((category) => ({ category }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const label = categoryLabel(category);
  return {
    title: `${label}: how to spot the scams`,
    description: CATEGORY_INTROS[category] ?? `Practice spotting scams in ${label.toLowerCase()}.`,
    alternates: { canonical: `/scams/${category}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const list = getScenarios().filter((s) => s.category === category);
  if (list.length === 0) notFound();

  // The tricks that show up most in this category's scams.
  const counts = new Map<string, number>();
  for (const s of list) for (const f of s.red_flags) counts.set(f.type, (counts.get(f.type) ?? 0) + 1);
  const tricks = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);

  return (
    <div className="space-y-6 pt-2">
      <div>
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
          <Link href="/scams" className="hover:text-slate-800">
            Scam library
          </Link>
        </nav>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{categoryLabel(category)}</h1>
        {CATEGORY_INTROS[category] && <p className="mt-2 text-base text-slate-700">{CATEGORY_INTROS[category]}</p>}
      </div>

      {tricks.length > 0 && (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="font-semibold text-slate-900">Tricks to watch for</h2>
          <ul className="mt-3 space-y-3">
            {tricks.map(([type]) => {
              const t = flagTip(type);
              return (
                <li key={type}>
                  <p className="font-medium text-slate-900">{t.name}</p>
                  <p className="text-sm text-slate-600">{t.tip}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-2 font-semibold text-slate-900">Practice messages</h2>
        <ScenarioList scenarios={list} />
      </section>
    </div>
  );
}
