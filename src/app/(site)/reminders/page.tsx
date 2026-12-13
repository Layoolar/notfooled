import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Card, PageTitle } from "../../../components/Prose";
import { ReminderSignup } from "../../../components/ReminderSignup";
import { ReminderStatus } from "../../../views/Account";
import { features } from "../../../server/env";

export const metadata: Metadata = {
  title: "Daily reminders",
  description: "A short email each morning with the day's scam challenge, or a weekly roundup. Free, and you can stop any time.",
  alternates: { canonical: "/reminders" },
};

export default function RemindersPage() {
  return (
    <div className="space-y-5">
      <PageTitle title="Reminders" intro="A nudge to practice for a minute a day. That's how the habit sticks." />
      <Suspense fallback={null}>
        <ReminderStatus />
      </Suspense>
      {features.reminders ? (
        <ReminderSignup title="Sign up" />
      ) : (
        <Card>
          <p>Email reminders aren&apos;t switched on yet. Meanwhile, bookmark the <Link href="/daily" className="font-medium text-indigo-700 underline">daily challenge</Link>.</p>
        </Card>
      )}
      <Card>
        <h2 className="font-semibold text-slate-900">What you&apos;ll get</h2>
        <ul className="list-disc space-y-1 pl-6 text-slate-700">
          <li><strong>Daily:</strong> one short email in the morning (US time) with a link to the day&apos;s challenge and a tip.</li>
          <li><strong>Weekly:</strong> on Sunday evening, the week&apos;s messages and which one fooled the most people.</li>
          <li>Every email has an unsubscribe link at the bottom. One click and it stops.</li>
        </ul>
        <p className="text-sm text-slate-600">
          Remember: we will never ask you for a password, a code, or money. If an email &quot;from us&quot; does, it isn&apos;t from us.
        </p>
      </Card>
    </div>
  );
}
