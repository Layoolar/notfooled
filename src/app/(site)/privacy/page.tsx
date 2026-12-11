import type { Metadata } from "next";
import { PageTitle, Prose } from "../../../components/Prose";
import { SITE } from "../../../site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `${SITE.name} doesn't collect your name, email or anything you type. Your progress stays on your own device.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="space-y-5">
      <PageTitle title="Privacy" intro="Short version: we don't know who you are, and we'd like to keep it that way." />
      <Prose>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>No accounts.</strong> There is no sign-up, so we never ask for your name, email or phone number.
          </li>
          <li>
            <strong>Your progress stays on your device.</strong> Scores, streaks and settings are saved in your
            browser&apos;s local storage. They never leave your device. Clearing your browser data deletes them.
          </li>
          <li>
            <strong>No advertising or tracking cookies.</strong> We don&apos;t sell or share data, because we
            don&apos;t have any to sell.
          </li>
          <li>
            <strong>Visit counts:</strong> if we count visits, we use a privacy-friendly tool that doesn&apos;t use
            cookies or identify you. Like every website, our hosting provider briefly processes technical data such as
            your IP address to deliver pages.
          </li>
        </ul>

        <h2>Practice messages</h2>
        <p>
          Nothing you tap or answer in a practice message is sent anywhere. The links don&apos;t open and the buttons
          don&apos;t submit anything.
        </p>

        <h2>Contact</h2>
        <p>
          Questions: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
        <p className="text-sm text-slate-500">Last updated December 2026.</p>
      </Prose>
    </div>
  );
}
