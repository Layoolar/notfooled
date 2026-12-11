import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="text-slate-600">
        Good instinct to check the address, though. That&apos;s exactly what to do with links in unexpected messages.
      </p>
      <Link href="/" className="inline-block rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white">
        Go to the home page
      </Link>
    </div>
  );
}
