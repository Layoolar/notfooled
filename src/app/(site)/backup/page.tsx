import type { Metadata } from "next";
import { PageTitle } from "../../../components/Prose";
import { Backup } from "../../../views/Account";

export const metadata: Metadata = {
  title: "Back up your progress",
  description: "Save your streak and scores with your email, and restore them on a new phone or computer. No password needed.",
  alternates: { canonical: "/backup" },
};

export default function BackupPage() {
  return (
    <div className="space-y-5">
      <PageTitle
        title="Back up your progress"
        intro="Your streak and scores are saved only on this device. Back them up to move to a new phone or computer."
      />
      <Backup />
    </div>
  );
}
