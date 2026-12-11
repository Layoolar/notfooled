import Link from "next/link";
import { HomeProgress } from "../../views/Home";
import { getScenarios } from "../../lib/content";
import { categoryLabel } from "../../lib/labels";

export default function HomePage() {
  const scenarios = getScenarios();
  const categories = [...new Set(scenarios.map((s) => s.category))];
  const real = scenarios.filter((s) => !s.is_scam).length;

  return (
    <div className="space-y-6 pt-6">
      <section className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Can you spot a scam?</h1>
        <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-slate-600">
          Practice on realistic texts and emails. Find the warning signs, and learn how you could have known, before a
          real scammer tests you.
        </p>
        <p className="mt-2 text-sm text-slate-500">Free · no sign-up · nothing to install</p>
      </section>

      <HomeProgress />

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold text-slate-900">How it works</h2>
        <ol className="mt-3 space-y-2 text-base text-slate-700">
          <li>1. Read a message, just as it would arrive on your phone or in your inbox.</li>
          <li>2. Decide: is it real, a scam, or are you not sure?</li>
          <li>3. Tap the warning signs you can find. Then see all of them, and what to do instead.</li>
        </ol>
        <p className="mt-4 text-sm text-slate-500">
          {scenarios.length} practice messages, and {real} of them are real. Learning to trust real messages matters as
          much as catching fakes.
        </p>
      </section>

      <section>
        <h2 className="mb-2 font-semibold text-slate-900">What you&apos;ll practice</h2>
        <ul className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <li key={c}>
              <Link
                href={`/scams/${c}`}
                className="inline-block rounded-full bg-white px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              >
                {categoryLabel(c)}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Link href="/what-now" className="rounded-2xl bg-red-50 p-5 ring-1 ring-red-200 hover:bg-red-100">
          <p className="font-semibold text-red-900">Think you already got scammed?</p>
          <p className="mt-1 text-sm text-red-800">Step-by-step help: what to do in the next hour →</p>
        </Link>
        <Link href="/partners" className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 hover:bg-slate-50">
          <p className="font-semibold text-slate-900">Teach a class or help a parent?</p>
          <p className="mt-1 text-sm text-slate-600">Free lesson plan, printable cheat sheet and more →</p>
        </Link>
      </section>
    </div>
  );
}
