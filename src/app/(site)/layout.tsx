import Link from "next/link";
import { SITE } from "../../site";
import { publicFeatures } from "../../server/env";
import { FeaturesProvider } from "../../lib/features";

const NAV = [
  { href: "/daily", label: "Daily" },
  { href: "/practice", label: "Practice" },
  { href: "/scams", label: "Scam library", wideOnly: true },
  { href: "/what-now", label: "Got scammed?", short: "Help" },
];

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const features = publicFeatures();
  return (
    <FeaturesProvider value={features}>
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex shrink-0 items-center gap-2 font-bold tracking-tight">
            <svg aria-hidden viewBox="0 0 64 64" className="h-7 w-7">
              <rect width="64" height="64" rx="14" fill="#4f46e5" />
              <path d="M18 33l9 9 19-20" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {SITE.name}
          </Link>
          <nav aria-label="Main" className="-mr-2 flex gap-0.5 text-sm">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`whitespace-nowrap rounded-lg px-2 py-2 font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 ${
                  n.wideOnly ? "hidden sm:block" : ""
                }`}
              >
                {n.short ? (
                  <>
                    <span className="sm:hidden">{n.short}</span>
                    <span className="hidden sm:inline">{n.label}</span>
                  </>
                ) : (
                  n.label
                )}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-16 pt-4">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white print:hidden">
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-8 text-sm text-slate-600">
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
            <Link href="/daily" className="hover:text-slate-900">Daily challenge</Link>
            <Link href="/practice" className="hover:text-slate-900">Practice</Link>
            <Link href="/scams" className="hover:text-slate-900">Scam library</Link>
            <Link href="/what-now" className="hover:text-slate-900">I think I got scammed</Link>
            {features.db && <Link href="/family" className="hover:text-slate-900">Family &amp; class groups</Link>}
            {features.reminders && <Link href="/reminders" className="hover:text-slate-900">Daily reminders</Link>}
            {features.email && <Link href="/backup" className="hover:text-slate-900">Back up your progress</Link>}
            <Link href="/cheat-sheet" className="hover:text-slate-900">Printable cheat sheet</Link>
            <Link href="/partners" className="hover:text-slate-900">For teachers &amp; partners</Link>
            <Link href="/about" className="hover:text-slate-900">About</Link>
            <Link href="/privacy" className="hover:text-slate-900">Privacy</Link>
          </nav>
          <p className="text-xs leading-relaxed text-slate-500">
            {SITE.name} is a free training site. Practice messages are made up or based on reported scams, with links
            and phone numbers changed so they lead nowhere. We are not affiliated with Wells Fargo, Amazon, USPS, the
            IRS, PayPal, Apple or any company shown. Their names appear only to teach people to recognize scams that
            impersonate them.
          </p>
          <p className="text-xs text-slate-500">
            Questions or corrections:{" "}
            <a href={`mailto:${SITE.email}`} className="underline">
              {SITE.email}
            </a>
          </p>
        </div>
      </footer>
    </div>
    </FeaturesProvider>
  );
}
