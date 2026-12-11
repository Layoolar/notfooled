import type { Metadata } from "next";
import { PrintButton } from "../../../components/PrintButton";
import { SITE } from "../../../site";

export const metadata: Metadata = {
  title: "Scam warning signs: printable cheat sheet",
  description: "One page with the warning signs of scam texts, emails and calls, and the one habit that stops most scams. Free to print and share.",
  alternates: { canonical: "/cheat-sheet" },
};

const SIGNS = [
  ["It rushes you", "\"Within 24 hours\", \"account closed today\", \"act now\". Pressure is there to stop you from checking."],
  ["It asks for secrets", "Passwords, PINs, one-time codes, your Social Security number. No real company asks for these by text or email."],
  ["It wants unusual payment", "Gift cards, crypto, Zelle to a person, wire transfers, or cash. These are hard to get back."],
  ["The sender looks off", "A random phone number, a free email address, or a web address with extra words (amazon-support-orders.com)."],
  ["You didn't expect it", "An order you didn't place, a refund you weren't owed, a prize you didn't enter."],
  ["It gives you a number to call", "Fake fraud alerts and fake invoices want you to call them. Use the number on your card instead."],
  ["It says don't tell anyone", "\"Don't call me, my phone is broken.\" \"Keep this between us.\" Secrecy protects the scammer."],
  ["It moves you somewhere private", "WhatsApp, Telegram, a new phone number. Scammers want you away from people who could warn you."],
  ["It's too good to be true", "Guaranteed returns, high pay for easy work, a crypto \"mentor\" who wants to help you."],
  ["Someone offers to fix your computer", "Real tech companies don't contact you about viruses. Never let a stranger control your device."],
];

export default function CheatSheetPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-sm text-slate-600">Free to print, copy and hand out.</p>
        <PrintButton />
      </div>

      <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 print:p-0 print:shadow-none print:ring-0">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl print:text-2xl">
          10 signs a message is a scam
        </h1>
        <div className="mt-4 rounded-xl bg-indigo-50 p-4 ring-1 ring-indigo-100 print:bg-white print:ring-2 print:ring-slate-900">
          <p className="text-lg font-bold text-indigo-950 print:text-black">The one habit that stops most scams</p>
          <p className="mt-1 text-base text-indigo-950 print:text-black">
            <strong>Stop. Then check on your own.</strong> Don&apos;t use the link, number or reply in the message. Open
            the company&apos;s app, type their website yourself, or call the number on your card or a bill. If it was
            real, it will be there.
          </p>
        </div>

        <ol className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2 print:grid-cols-2">
          {SIGNS.map(([title, text], i) => (
            <li key={title} className="flex gap-3 break-inside-avoid">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white print:border print:border-black print:bg-white print:text-black">
                {i + 1}
              </span>
              <span>
                <span className="block font-semibold text-slate-900">{title}</span>
                <span className="block text-sm text-slate-600 print:text-black">{text}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid gap-4 border-t border-slate-200 pt-4 text-sm sm:grid-cols-2 print:grid-cols-2">
          <div>
            <p className="font-semibold text-slate-900">Real organizations will never</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-700 print:text-black">
              <li>Ask for your password or a code they sent you</li>
              <li>Ask you to pay with gift cards or crypto</li>
              <li>Ask you to move money to &ldquo;keep it safe&rdquo;</li>
              <li>Threaten arrest by text or email (IRS, Social Security)</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-900">If you think you were scammed</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-700 print:text-black">
              <li>Call your bank right away</li>
              <li>Report it: ReportFraud.ftc.gov</li>
              <li>Forward scam texts to 7726</li>
              <li>Free help: AARP Fraud Watch, 877-908-3360</li>
            </ul>
          </div>
        </div>

        <p className="mt-6 border-t border-slate-200 pt-3 text-center text-sm text-slate-500 print:text-black">
          Practice spotting scams for free at <strong>{SITE.url.replace(/^https?:\/\//, "")}</strong>
        </p>
      </article>
    </div>
  );
}
