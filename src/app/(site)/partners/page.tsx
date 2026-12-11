import type { Metadata } from "next";
import Link from "next/link";
import { CopyBox } from "../../../components/CopyBox";
import { Card, PageTitle, Prose } from "../../../components/Prose";
import { SITE, absoluteUrl } from "../../../site";

export const metadata: Metadata = {
  title: "For teachers, libraries and partners",
  description: `Free scam-spotting practice for your class, library, senior center or newsletter: a 30-minute lesson plan, printable cheat sheet and an embeddable daily challenge.`,
  alternates: { canonical: "/partners" },
};

const EMBED = `<iframe src="${absoluteUrl("/embed/daily")}" title="Daily scam challenge" width="100%" height="900" style="border:0;max-width:680px" loading="lazy"></iframe>`;

const BLURB = `Can you spot a scam? ${SITE.name} is a free website where you practice on realistic texts and emails (bank alerts, USPS and toll texts, Amazon orders, IRS messages) and learn the warning signs. No sign-up, nothing to install, and it works on your phone. Try today's challenge: ${absoluteUrl("/daily")}`;

export default function PartnersPage() {
  return (
    <div className="space-y-5">
      <PageTitle
        title="For teachers, libraries and partners"
        intro="Everything here is free to use, print and share. You don't need to ask us or tell us anything first."
      />

      <Card>
        <h2 className="text-lg font-bold text-slate-900">30-minute lesson plan</h2>
        <p className="text-sm text-slate-500">For a class in person or on Zoom. Participants use their own phone or a computer.</p>
        <Prose>
          <ol>
            <li>
              <strong>5 min: the one habit.</strong> Scammers rush you. The habit that stops most scams is &ldquo;Stop.
              Then check on your own&rdquo;: use the app, the website you type yourself, or the number on your card.
              Never the link or number in the message.
            </li>
            <li>
              <strong>15 min: practice together.</strong> Everyone opens <strong>{SITE.url.replace(/^https?:\/\//, "")}/daily</strong>{" "}
              and plays today&apos;s challenge. Then share your screen and go through 3 or 4 messages from the{" "}
              <Link href="/scams">scam library</Link> together. Ask the room: real or scam? What gave it away?
            </li>
            <li>
              <strong>5 min: if it happens to you.</strong> Walk through the{" "}
              <Link href="/what-now">&ldquo;I think I got scammed&rdquo; page</Link>: call your bank, report it, and talk
              to someone.
            </li>
            <li>
              <strong>5 min: questions,</strong> and hand out the <Link href="/cheat-sheet">printable cheat sheet</Link>.
            </li>
          </ol>
          <p>
            Good messages to go through together: the <Link href="/scam/toll-001">unpaid toll text</Link>, the{" "}
            <Link href="/scam/bank-002">bank fraud alert</Link>, the{" "}
            <Link href="/scam/family-001">&ldquo;new number&rdquo; family text</Link>, and a real one, such as the{" "}
            <Link href="/scam/bank-003">real purchase alert</Link>.
          </p>
        </Prose>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-slate-900">Printable cheat sheet</h2>
        <p className="text-base text-slate-700">
          One page with the 10 warning signs and what to do. Print as many as you like.
        </p>
        <Link
          href="/cheat-sheet"
          className="inline-block rounded-xl bg-slate-900 px-4 py-2.5 font-semibold text-white hover:bg-slate-800"
        >
          Open the cheat sheet
        </Link>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-slate-900">Put the daily challenge on your website</h2>
        <p className="text-base text-slate-700">
          Paste this code into your page. It shows a new message every day, and visitors&apos; scores stay on their own
          devices.
        </p>
        <CopyBox text={EMBED} label="Copy code" />
        <p className="text-sm text-slate-500">
          <Link href="/embed/daily" className="font-medium text-indigo-700 underline">
            Preview the embed
          </Link>
        </p>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-slate-900">For your newsletter or Facebook page</h2>
        <CopyBox text={BLURB} />
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-slate-900">Want something specific?</h2>
        <p className="text-base text-slate-700">
          We can add practice messages about scams your community is seeing, or run a free session over Zoom. Email{" "}
          <a href={`mailto:${SITE.email}`} className="font-medium text-indigo-700 underline">
            {SITE.email}
          </a>
          .
        </p>
      </Card>
    </div>
  );
}
