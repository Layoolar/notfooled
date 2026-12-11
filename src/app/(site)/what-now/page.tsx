import type { Metadata } from "next";
import { Card, PageTitle, Prose } from "../../../components/Prose";

export const metadata: Metadata = {
  title: "I think I got scammed: what to do now",
  description:
    "Step-by-step help if you sent money, shared a password or code, gave your Social Security number, or let someone into your computer. Who to call and where to report it.",
  alternates: { canonical: "/what-now" },
};

const STEPS = [
  {
    id: "money",
    title: "I sent money or paid something",
    steps: [
      <>
        <strong>Call your bank or card company right now</strong>, using the number on the back of your card or in
        their app. Say &ldquo;I was scammed&rdquo; and ask them to stop or reverse the payment. The sooner you call, the
        better your chances.
      </>,
      <>
        <strong>Zelle, Venmo, Cash App or a wire transfer:</strong> call your bank or the app&apos;s support through the
        app itself. Ask them to try to recall the payment.
      </>,
      <>
        <strong>Gift cards:</strong> call the company that sold the card (the number is on the back of the card or on
        the FTC&apos;s{" "}
        <a href="https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams" target="_blank" rel="noopener noreferrer">
          gift card scams page
        </a>
        ). Keep the card and the receipt.
      </>,
      <>
        <strong>Crypto:</strong> contact the exchange you used, through its own website or app, and report the
        scammer&apos;s wallet address.
      </>,
    ],
  },
  {
    id: "password",
    title: "I gave a password or a sign-in code",
    steps: [
      <>
        Change that password <strong>from the real app or by typing the website yourself</strong>. If you use the same
        password anywhere else, change it there too.
      </>,
      <>Turn on 2-step verification for the account.</>,
      <>Check recent activity and sign out of devices you don&apos;t recognize.</>,
      <>If it was your bank, email or phone carrier account, call them using a number you already trust.</>,
    ],
  },
  {
    id: "ssn",
    title: "I gave my Social Security number or ID",
    steps: [
      <>
        Go to{" "}
        <a href="https://www.identitytheft.gov" target="_blank" rel="noopener noreferrer">
          IdentityTheft.gov
        </a>{" "}
        (from the FTC). It gives you a personal recovery plan.
      </>,
      <>
        <strong>Freeze your credit, for free,</strong> at all three bureaus:{" "}
        <a href="https://www.equifax.com/personal/credit-report-services/credit-freeze/" target="_blank" rel="noopener noreferrer">
          Equifax
        </a>
        ,{" "}
        <a href="https://www.experian.com/freeze/center.html" target="_blank" rel="noopener noreferrer">
          Experian
        </a>{" "}
        and{" "}
        <a href="https://www.transunion.com/credit-freeze" target="_blank" rel="noopener noreferrer">
          TransUnion
        </a>
        . A freeze stops anyone opening new credit in your name.
      </>,
      <>
        Get an{" "}
        <a href="https://www.irs.gov/identity-theft-fraud-scams/get-an-identity-protection-pin" target="_blank" rel="noopener noreferrer">
          IRS Identity Protection PIN
        </a>{" "}
        so nobody else can file a tax return as you.
      </>,
    ],
  },
  {
    id: "device",
    title: "I installed an app or let someone into my computer or phone",
    steps: [
      <>
        <strong>Disconnect from the internet</strong> (turn off Wi-Fi, or unplug the cable).
      </>,
      <>Uninstall the app they asked you to install (such as AnyDesk, TeamViewer or a &ldquo;support&rdquo; tool).</>,
      <>Run a security scan, or ask a trusted local repair shop for help.</>,
      <>
        <strong>From a different device</strong>, change your passwords for email and banking, and call your bank to
        warn them.
      </>,
    ],
  },
  {
    id: "clicked",
    title: "I only clicked a link (and typed nothing)",
    steps: [
      <>
        Close the page. Most of the time, a click alone does no harm on an up-to-date phone or computer.
      </>,
      <>If you typed anything (a password, card number or code), follow the steps above for that.</>,
      <>Keep your phone and browser updated, and delete the message.</>,
    ],
  },
];

export default function WhatNowPage() {
  return (
    <div className="space-y-5">
      <PageTitle
        title="I think I got scammed. What now?"
        intro="Take a breath. Scams fool smart, careful people every day. What matters now is acting quickly, and you're doing that."
      />

      <Card tone="amber">
        <h2 className="font-semibold text-amber-950">First: stop all contact</h2>
        <p className="text-base text-amber-900">
          Don&apos;t reply, don&apos;t call them back, and don&apos;t send anything else, even if they promise a refund
          or threaten you. A second person who offers to &ldquo;recover your money&rdquo; for a fee is usually part of
          the same scam.
        </p>
      </Card>

      <nav aria-label="What happened?" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <p className="font-semibold text-slate-900">What happened?</p>
        <ul className="mt-2 space-y-1.5">
          {STEPS.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-base font-medium text-indigo-700 underline underline-offset-2">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {STEPS.map((s) => (
        <section key={s.id} id={s.id} className="scroll-mt-20 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
          <div className="mt-3">
            <Prose>
              <ol>
                {s.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </Prose>
          </div>
        </section>
      ))}

      <section id="report" className="scroll-mt-20 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-bold text-slate-900">Then report it</h2>
        <div className="mt-3">
          <Prose>
            <ul>
              <li>
                <a href="https://reportfraud.ftc.gov" target="_blank" rel="noopener noreferrer">
                  ReportFraud.ftc.gov
                </a>{" "}
                for any scam. Reports help the FTC warn others and build cases.
              </li>
              <li>
                <a href="https://www.ic3.gov" target="_blank" rel="noopener noreferrer">
                  IC3.gov
                </a>{" "}
                (the FBI) for online crime, especially if you lost money.
              </li>
              <li>
                <strong>Scam texts:</strong> forward them to <strong>7726</strong> (it spells SPAM), then delete them.
              </li>
              <li>
                <strong>Fake Social Security messages:</strong>{" "}
                <a href="https://oig.ssa.gov" target="_blank" rel="noopener noreferrer">
                  oig.ssa.gov
                </a>
                .
              </li>
            </ul>
          </Prose>
        </div>
      </section>

      <Card tone="green">
        <h2 className="text-lg font-bold text-emerald-950">Talk to someone, free</h2>
        <ul className="space-y-2 text-base text-emerald-950">
          <li>
            <strong>AARP Fraud Watch Network Helpline: 877-908-3360.</strong> Trained volunteers, free, for people of
            any age.
          </li>
          <li>
            <strong>National Elder Fraud Hotline: 1-833-FRAUD-11 (1-833-372-8311).</strong> From the U.S. Department of
            Justice, for people 60 and over.
          </li>
        </ul>
        <p className="text-sm text-emerald-900">
          Feeling embarrassed is normal, and it&apos;s exactly what scammers count on to keep people quiet. Telling
          someone you trust is one of the best things you can do.
        </p>
      </Card>

      <p className="text-xs text-slate-500">
        This page is general guidance, not legal or financial advice. Phone numbers and websites were checked in
        December 2026.
      </p>
    </div>
  );
}
