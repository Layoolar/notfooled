import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "../../../components/Prose";
import { UnsubscribeForm } from "../../../views/Account";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

export default function UnsubscribePage() {
  return (
    <div className="space-y-5">
      <PageTitle title="Unsubscribe" intro="Stop all reminder emails from us." />
      <Suspense fallback={null}>
        <UnsubscribeForm />
      </Suspense>
    </div>
  );
}
