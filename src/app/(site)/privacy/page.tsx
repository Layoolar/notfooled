import type { Metadata } from "next";
import { PageTitle, Prose } from "../../../components/Prose";
import { SITE } from "../../../site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `${SITE.name} has no accounts. Your progress stays on your device. Reminders, backups and groups are optional and store as little as possible.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="space-y-5">
      <PageTitle title="Privacy" intro="Short version: no accounts, no tracking, and we keep as little as we can." />
      <Prose>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>No accounts.</strong> You can use everything without signing up. We only ask for an email address if
            you choose reminders or a backup (see below).
          </li>
          <li>
            <strong>Your progress stays on your device.</strong> Scores, streaks and settings are saved in your
            browser&apos;s local storage. They never leave your device. Clearing your browser data deletes them.
          </li>
          <li>
            <strong>Anonymous answer counts.</strong> When you finish a practice round or the daily challenge, we add
            your answers to running totals (for example, &quot;how many people said this message was a scam&quot;) and,
            for the daily challenge, your score to a count of scores. Nothing that identifies you is attached, and we
            don&apos;t keep a record of each answer.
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

        <h2>Optional features</h2>
        <ul>
          <li>
            <strong>Email reminders:</strong> we store your email address, which emails you chose, and when we last
            sent one. We send nothing until you confirm by clicking the link in our first email. Every email has an
            unsubscribe link. Sign-ups that are never confirmed are deleted after a week.
          </li>
          <li>
            <strong>Progress backup:</strong> we store a copy of your progress (scores, streaks, settings) under a
            scrambled (hashed) version of your email address, not the address itself. Codes we email you expire after 10
            minutes.
          </li>
          <li>
            <strong>Family &amp; class groups:</strong> we store the group name, the names members choose to show, and
            each member&apos;s daily scores and streak for the last two weeks. Only members can see a group. Groups with
            no activity are deleted automatically.
          </li>
          <li>
            <strong>Abuse protection:</strong> to stop the forms being misused, we briefly store a scrambled (hashed)
            version of your IP address with a request count. These records delete themselves within a day.
          </li>
          <li>
            We never sell or share any of this, and we use your email only for what you signed up for. To have your data
            deleted, unsubscribe using the link in any email, leave your group, or write to us.
          </li>
        </ul>
        <p>
          Our emails are sent through Google Workspace and Namecheap mail servers, and data is stored with MongoDB
          Atlas. These providers process it only to run the service.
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
