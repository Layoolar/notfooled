import type { Metadata } from "next";
import Link from "next/link";
import { getScenarios } from "../../../lib/content";
import { categoryLabel } from "../../../lib/labels";
import { ScenarioList } from "../../../components/ScenarioList";

export const metadata: Metadata = {
  title: "Scam library: practice messages",
  description:
    "Every practice message in one place: bank alerts, USPS and toll texts, Amazon orders, IRS and Social Security, job offers, crypto and more. Some are real.",
  alternates: { canonical: "/scams" },
};

export default function ScamsPage() {
  const scenarios = getScenarios();
  const byCategory = new Map<string, typeof scenarios>();
  for (const s of scenarios) byCategory.set(s.category, [...(byCategory.get(s.category) ?? []), s]);

  return (
    <div className="space-y-6 pt-2">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Scam library</h1>
        <p className="mt-1 text-base text-slate-600">
          Pick any message and try it. Some are real, so you can practice telling them apart.
        </p>
      </div>
      {[...byCategory.entries()].map(([cat, list]) => (
        <section key={cat}>
          <h2 className="mb-2 flex items-baseline justify-between font-semibold text-slate-900">
            <Link href={`/scams/${cat}`} className="hover:underline">
              {categoryLabel(cat)}
            </Link>
            <span className="text-sm font-normal text-slate-500">{list.length}</span>
          </h2>
          <ScenarioList scenarios={list} />
        </section>
      ))}
    </div>
  );
}
