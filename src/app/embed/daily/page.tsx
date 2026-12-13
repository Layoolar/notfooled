import type { Metadata } from "next";
import { Daily } from "../../../views/Daily";
import { getDailySchedule, getScenarios } from "../../../lib/content";
import { publicFeatures } from "../../../server/env";
import { FeaturesProvider } from "../../../lib/features";

export const metadata: Metadata = {
  title: "Daily scam challenge",
  robots: { index: false },
};

/** The daily challenge without the site's header and footer, for partners to put on their own websites. */
export default function EmbedDailyPage() {
  return (
    <div className="mx-auto max-w-2xl px-3 py-3">
      <FeaturesProvider value={publicFeatures()}>
        <Daily scenarios={getScenarios()} schedule={getDailySchedule()} embed />
      </FeaturesProvider>
    </div>
  );
}
