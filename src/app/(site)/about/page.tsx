import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle, Prose } from "../../../components/Prose";
import { SITE } from "../../../site";

export const metadata: Metadata = {
  title: "About",
  description: `Why ${SITE.name} exists, who makes it, and how the practice messages are written and checked.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="space-y-5">
      <PageTitle title={`About ${SITE.name}`} intro="A free place to practice spotting scams, before a real one reaches you." />

      <Prose>
        <h2>Why this exists</h2>
        <p>
          Americans reported losing more than $12 billion to fraud in 2024, according to the FTC, and many losses are
          never reported. Most advice about scams is a list of tips to read. But spotting a scam is a skill, and skills
          come from practice.
        </p>
        <p>
          So {SITE.name} lets you practice. You see realistic texts and emails, decide whether each one is real, find
          the warning signs yourself, and learn how you could have known. Some messages are real, because learning to
          trust real messages matters too.
        </p>

        <h2>How the practice messages are made</h2>
        <p>Every message carries a label saying where it comes from:</p>
        <ul>
          <li>
            <strong>Based on a real scam pattern:</strong> closely follows a scam reported by the FTC, FBI, U.S. Postal
            Inspection Service or another official source, with a link to that source. Names, links and phone numbers
            are changed.
          </li>
          <li>
            <strong>Example written for training:</strong> written to show a known scam pattern, or what a real message
            from a company looks like.
          </li>
          <li>
            <strong>Real scam message:</strong> the actual text from a public source, with personal details removed. We
            only use these where the source allows it.
          </li>
        </ul>
        <p>
          Messages are written with help from AI tools, checked against official sources, and reviewed by a person
          before they&apos;re published. We never present an AI-written example as a real scam.
        </p>

        <h2>Safety</h2>
        <ul>
          <li>
            Links in practice messages never open. Scam web addresses end in <code>.example</code>, a name reserved so
            it can never belong to a real website.
          </li>
          <li>Phone numbers use the 555-01xx range, which is reserved for fiction.</li>
          <li>
            Real company names appear so you can recognize scams that copy them. We don&apos;t use their logos, and we
            aren&apos;t affiliated with any of them.
          </li>
        </ul>
      </Prose>

      {SITE.maker.name && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900">Who makes this</h2>
          <p className="text-base text-slate-700">
            {SITE.name} is made by {SITE.maker.name}, based in {SITE.maker.location}.{" "}
            {SITE.maker.linkedin && (
              <a href={SITE.maker.linkedin} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-700 underline">
                LinkedIn
              </a>
            )}
          </p>
        </Card>
      )}

      <Card>
        <h2 className="text-lg font-bold text-slate-900">Free, with nothing to sell</h2>
        <p className="text-base text-slate-700">
          No ads, no accounts, and we never ask for your personal details. See our{" "}
          <Link href="/privacy" className="font-medium text-indigo-700 underline">
            privacy page
          </Link>
          . Found a mistake, or represent a company shown here? Email{" "}
          <a href={`mailto:${SITE.email}`} className="font-medium text-indigo-700 underline">
            {SITE.email}
          </a>{" "}
          and we&apos;ll respond within 2 working days.
        </p>
      </Card>
    </div>
  );
}
