import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "../../../components/Prose";
import { Family } from "../../../views/Family";

export const metadata: Metadata = {
  title: "Family & class groups",
  description: "Do the daily scam challenge together. See each other's scores and streaks. No accounts, just a group code.",
  alternates: { canonical: "/family" },
};

export default function FamilyPage() {
  return (
    <div className="space-y-5">
      <PageTitle
        title="Family & class groups"
        intro="Play the daily challenge together and see who's keeping their streak. Great for checking in on parents and grandparents."
      />
      <Suspense fallback={<p className="py-10 text-center text-slate-500">Loading…</p>}>
        <Family />
      </Suspense>
    </div>
  );
}
