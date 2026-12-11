import type { Scenario } from "../types";

/** Where this message comes from: written for training, or based on a reported real scam. */
export function Provenance({ scenario: s }: { scenario: Scenario }) {
  const label =
    s.origin === "real"
      ? "Real scam message, with personal details and links removed."
      : s.origin === "adapted"
        ? s.is_scam
          ? "Based on a real scam pattern. Names, links and numbers changed."
          : "Based on a real message format. Names, links and numbers changed."
        : "Example written for training.";
  return (
    <p className="text-xs text-slate-500">
      <span className="font-medium text-slate-600">{label}</span>
      {s.origin_note && <> {s.origin_note}</>}
      {s.source_url && (
        <>
          {" "}
          <a href={s.source_url} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-700">
            Source
          </a>
        </>
      )}
    </p>
  );
}
