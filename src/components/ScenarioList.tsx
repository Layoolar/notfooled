import Link from "next/link";
import type { Scenario } from "../types";

const LEVEL: Record<string, string> = { beginner: "Easy", intermediate: "Medium", advanced: "Hard" };

/** A list of practice messages. It never says which are scams: that's the exercise. */
export function ScenarioList({ scenarios }: { scenarios: Scenario[] }) {
  return (
    <ul className="space-y-2">
      {scenarios.map((s) => (
        <li key={s.id}>
          <Link
            href={`/scam/${s.id}`}
            className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <span aria-hidden className="text-xl">
              {s.channel === "email" ? "✉️" : "💬"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-medium text-slate-900">{s.title}</span>
              <span className="text-sm text-slate-500">
                {s.channel === "email" ? "Email" : "Text message"} · {LEVEL[s.difficulty]}
              </span>
            </span>
            <span aria-hidden className="text-slate-400">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
