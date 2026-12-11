import type { Metadata } from "next";
import { Results } from "../../../views/Results";
import { getScenarios } from "../../../lib/content";

export const metadata: Metadata = { title: "Your results", robots: { index: false } };

export default function ResultsPage() {
  return <Results scenarios={getScenarios()} />;
}
