import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getScenario, getScenarios } from "../../../../lib/content";
import { categoryLabel } from "../../../../lib/labels";
import { signsFor, teaser } from "../../../../lib/scenarios";
import { Single } from "../../../../views/Single";
import { Provenance } from "../../../../components/Provenance";

export const dynamicParams = false;

export function generateStaticParams() {
  return getScenarios().map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const s = getScenario((await params).id);
  if (!s) return {};
  const title = `${s.title}: real or scam?`;
  return {
    title,
    description: teaser(s),
    alternates: { canonical: `/scam/${s.id}` },
    openGraph: { title, description: "Can you spot the warning signs? Try it, then see how you could have known." },
  };
}

export default async function ScamPage({ params }: { params: Promise<{ id: string }> }) {
  const s = getScenario((await params).id);
  if (!s) notFound();
  const related = getScenarios()
    .filter((x) => x.category === s.category && x.id !== s.id)
    .slice(0, 4);
  const signs = signsFor(s);

  return (
    <div className="space-y-6">
      <div>
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
          <Link href="/scams" className="hover:text-slate-800">
            Scam library
          </Link>{" "}
          ›{" "}
          <Link href={`/scams/${s.category}`} className="hover:text-slate-800">
            {categoryLabel(s.category)}
          </Link>
        </nav>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{s.title}: real or scam?</h1>
        <p className="mt-1 text-base text-slate-600">
          Look closely at this {s.channel === "email" ? "email" : "text message"}, decide, and then find the signs.
        </p>
      </div>

      <Single scenario={s} />

      {/* The full answer as plain text, for people who just want to know (and for search engines). */}
      <details className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <summary className="cursor-pointer font-semibold text-slate-900">
          Just tell me the answer <span className="text-sm font-normal text-slate-500">(skip the practice)</span>
        </summary>
        <div className="mt-3 space-y-3 text-base text-slate-700">
          <p className="font-semibold">{s.is_scam ? "This is a scam." : "This message is real."}</p>
          <h2 className="font-semibold text-slate-900">{s.is_scam ? "The warning signs" : "How you can tell it's real"}</h2>
          <ul className="list-disc space-y-1 pl-5">
            {signs.map((x) => (
              <li key={x.n}>{x.text}</li>
            ))}
          </ul>
          <p>{s.explanation}</p>
          <h2 className="font-semibold text-slate-900">What to do</h2>
          <p>{s.correct_action}</p>
          <Provenance scenario={s} />
        </div>
      </details>

      {related.length > 0 && (
        <section>
          <h2 className="mb-2 font-semibold text-slate-900">More {categoryLabel(s.category).toLowerCase()}</h2>
          <ul className="space-y-2">
            {related.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/scam/${r.id}`}
                  className="block rounded-xl bg-white px-4 py-3 text-base text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50"
                >
                  {r.title} <span className="text-sm text-slate-500">· {r.channel === "email" ? "Email" : "Text"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
