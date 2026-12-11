/** Simple styling for text-heavy pages. */
export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-4 text-base leading-relaxed text-slate-700 [&_a]:font-medium [&_a]:text-indigo-700 [&_a]:underline [&_a]:underline-offset-2 [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:font-semibold [&_h3]:text-slate-900 [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_strong]:text-slate-900 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
      {children}
    </div>
  );
}

export function PageTitle({ title, intro }: { title: string; intro?: React.ReactNode }) {
  return (
    <div className="pb-2 pt-2">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
      {intro && <p className="mt-2 text-lg text-slate-600">{intro}</p>}
    </div>
  );
}

export function Card({ tone = "white", children }: { tone?: "white" | "red" | "amber" | "green"; children: React.ReactNode }) {
  const style = {
    white: "bg-white ring-slate-200",
    red: "bg-red-50 ring-red-200",
    amber: "bg-amber-50 ring-amber-200",
    green: "bg-emerald-50 ring-emerald-200",
  }[tone];
  return <section className={`space-y-3 rounded-2xl p-5 shadow-sm ring-1 ${style}`}>{children}</section>;
}
