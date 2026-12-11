import type { Metadata } from "next";
import { Daily } from "../../../views/Daily";
import { getDailySchedule, getScenarios } from "../../../lib/content";

export const metadata: Metadata = {
  title: "Daily scam challenge",
  description: "One new message every day. Is it real or a scam? Find the warning signs and get your score.",
  alternates: { canonical: "/daily" },
  openGraph: { title: "Daily scam challenge: can you spot today's?", description: "One message. Real or scam? Find the signs. About a minute." },
};

export default function DailyPage() {
  return <Daily scenarios={getScenarios()} schedule={getDailySchedule()} />;
}
