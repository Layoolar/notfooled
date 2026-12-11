import type { Metadata } from "next";
import { Suspense } from "react";
import { Practice } from "../../../views/Practice";
import { getScenarios } from "../../../lib/content";

export const metadata: Metadata = {
  title: "Practice: 10 messages",
  description: "Ten realistic texts and emails. Decide which are scams, find the warning signs, and learn how to tell.",
  alternates: { canonical: "/practice" },
};

export default function PracticePage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-slate-500">Loading your practice…</p>}>
      <Practice scenarios={getScenarios()} />
    </Suspense>
  );
}
