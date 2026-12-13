"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { post } from "../lib/api";
import { useFeatures } from "../lib/features";
import { localDate, useProgress, type GroupLink } from "../lib/progress";
import { ShareButton } from "../components/ShareButton";
import { absoluteUrl } from "../site";

interface GroupView {
  code: string;
  name: string;
  kind: "family" | "class";
  maxMembers: number;
  members: { id: string; name: string; you: boolean; today: number | null; streak: number; playedThisWeek: number }[];
}

const input = "mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base";
const primary = "w-full rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-60";

export function Family() {
  const { db } = useFeatures();
  const [progress, update] = useProgress();
  const joinCode = useSearchParams().get("join")?.toUpperCase() ?? "";

  if (!db)
    return (
      <p className="rounded-2xl bg-white p-5 text-slate-700 ring-1 ring-slate-200">
        Groups aren&apos;t switched on for this site yet.
      </p>
    );
  if (!progress) return <p className="py-10 text-center text-slate-500">Loading…</p>;

  const groups = progress.groups;
  const add = (g: GroupLink) => update((p) => ({ ...p, groups: [...p.groups.filter((x) => x.code !== g.code), g] }));
  const remove = (code: string) => update((p) => ({ ...p, groups: p.groups.filter((x) => x.code !== code) }));
  const alreadyIn = groups.some((g) => g.code === joinCode);

  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <GroupCard key={g.code} link={g} onGone={() => remove(g.code)} />
      ))}

      {joinCode && !alreadyIn ? (
        <JoinForm initialCode={joinCode} onJoined={add} highlight />
      ) : (
        <>
          {groups.length === 0 && (
            <ul className="list-disc space-y-1 pl-6 text-slate-700">
              <li>Everyone plays the same daily challenge on their own phone.</li>
              <li>The group shows who played today, their score and their streak. Nothing else.</li>
              <li>No accounts. Just share the group code. Groups with no activity are deleted after a while.</li>
            </ul>
          )}
          {groups.length ? (
            <details className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <summary className="cursor-pointer font-medium text-indigo-700">Start or join another group</summary>
              <div className="mt-4 space-y-5">
                <CreateForm onCreated={add} />
                <JoinForm initialCode="" onJoined={add} />
              </div>
            </details>
          ) : (
            <>
              <CreateForm onCreated={add} />
              <JoinForm initialCode="" onJoined={add} />
            </>
          )}
        </>
      )}
    </div>
  );
}

function GroupCard({ link, onGone }: { link: GroupLink; onGone: () => void }) {
  const [view, setView] = useState<GroupView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gone, setGone] = useState(false);

  const load = useCallback(async () => {
    const res = await post<{ group: GroupView }>(`/api/groups/${link.code}`, {
      action: "view",
      memberId: link.memberId,
      token: link.token,
      date: localDate(),
    });
    if (res.ok) setView(res.group);
    else if (res.status === 403) setGone(true);
    else setError(res.error);
  }, [link]);

  useEffect(() => {
    void load();
  }, [load]);

  async function leave() {
    if (!window.confirm(`Leave "${link.name}"? You can join again with the code.`)) return;
    const res = await post(`/api/groups/${link.code}`, { action: "leave", memberId: link.memberId, token: link.token });
    if (res.ok || res.status === 403) onGone();
    else setError(res.error);
  }

  if (gone)
    return (
      <section className="rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
        <p className="text-amber-900">
          <strong>{link.name}</strong> ({link.code}) has expired or you were removed.
        </p>
        <button type="button" onClick={onGone} className="mt-2 text-sm font-medium underline">
          Remove from this list
        </button>
      </section>
    );

  const inviteUrl = absoluteUrl(`/family?join=${link.code}`);
  const sorted = view ? [...view.members].sort((a, b) => (b.today ?? -1) - (a.today ?? -1) || b.streak - a.streak) : [];
  const playedToday = view?.members.filter((m) => m.today !== null).length ?? 0;

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{view?.kind === "class" ? "Class" : "Family"} group</p>
          <h2 className="text-xl font-bold text-slate-900">{link.name}</h2>
        </div>
        <p className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-sm font-semibold text-slate-700">{link.code}</p>
      </div>

      {!view && !error && <p className="mt-4 text-slate-500">Loading…</p>}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}{" "}
          <button type="button" onClick={() => void load()} className="underline">
            Try again
          </button>
        </p>
      )}

      {view && (
        <>
          <p className="mt-3 text-sm text-slate-600">
            {playedToday} of {view.members.length} played today.
          </p>
          <table className="mt-2 w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="py-2 font-medium">Name</th>
                <th className="py-2 text-right font-medium">Today</th>
                <th className="py-2 text-right font-medium">Streak</th>
                <th className="hidden py-2 text-right font-medium sm:table-cell">This week</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((m) => (
                <tr key={m.id} className={m.you ? "font-semibold text-slate-900" : "text-slate-700"}>
                  <td className="py-2">
                    {m.name}
                    {m.you && <span className="ml-1 font-normal text-slate-500">(you)</span>}
                  </td>
                  <td className="py-2 text-right">{m.today ?? <span className="text-slate-400">–</span>}</td>
                  <td className="py-2 text-right">{m.streak > 0 ? `🔥 ${m.streak}` : "–"}</td>
                  <td className="hidden py-2 text-right sm:table-cell">{m.playedThisWeek}/7</td>
                </tr>
              ))}
            </tbody>
          </table>
          {view.members.find((m) => m.you)?.today === null && (
            <Link href="/daily" className="mt-4 block rounded-xl bg-indigo-600 px-4 py-3 text-center font-semibold text-white hover:bg-indigo-700">
              Play today&apos;s challenge
            </Link>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {view.members.length < view.maxMembers && (
              <ShareButton
                label="Invite someone"
                text={`Join our ${view.kind === "class" ? "class" : "family"} group on the daily scam challenge. Group code: ${link.code}`}
                url={inviteUrl}
              />
            )}
            <button type="button" onClick={() => void leave()} className="text-sm font-medium text-slate-500 underline hover:text-slate-700">
              Leave group
            </button>
          </div>
        </>
      )}
    </section>
  );
}

function CreateForm({ onCreated }: { onCreated: (g: GroupLink) => void }) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"family" | "class">("family");
  const [memberName, setMemberName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await post<{ code: string; memberId: string; token: string }>("/api/groups", { name, kind, memberName });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    onCreated({ code: res.code, name: name.trim(), memberId: res.memberId, token: res.token });
    setName("");
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 className="font-semibold text-slate-900">Start a group</h2>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Kind of group">
        {(["family", "class"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className={`rounded-xl px-3 py-2 text-sm font-semibold ring-1 ${kind === k ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-slate-700 ring-slate-300"}`}
          >
            {k === "family" ? "Family or friends (up to 20)" : "Class or club (up to 60)"}
          </button>
        ))}
      </div>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Group name</span>
        <input required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder={kind === "family" ? "The Johnsons" : "Senior Center Tuesday"} className={input} />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Your name (as others will see it)</span>
        <input required maxLength={30} value={memberName} onChange={(e) => setMemberName(e.target.value)} placeholder="Grandma Sue" className={input} />
      </label>
      <button type="submit" disabled={busy} className={primary}>
        {busy ? "Creating…" : "Create group"}
      </button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </form>
  );
}

function JoinForm({ initialCode, onJoined, highlight = false }: { initialCode: string; onJoined: (g: GroupLink) => void; highlight?: boolean }) {
  const [code, setCode] = useState(initialCode);
  const [memberName, setMemberName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!/^[A-Z]{3,10}-\d{3}$/.test(c)) return setError("Group codes look like MAPLE-427.");
    setBusy(true);
    setError(null);
    const res = await post<{ code: string; memberId: string; token: string }>(`/api/groups/${c}`, { action: "join", memberName });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    // Fetch the group's name to show in the list.
    const view = await post<{ group: GroupView }>(`/api/groups/${c}`, { action: "view", memberId: res.memberId, token: res.token, date: localDate() });
    setBusy(false);
    onJoined({ code: c, name: view.ok ? view.group.name : c, memberId: res.memberId, token: res.token });
    if (typeof window !== "undefined" && window.location.search) window.history.replaceState(null, "", "/family");
  }

  return (
    <form
      onSubmit={submit}
      className={`space-y-3 rounded-2xl p-5 shadow-sm ring-1 ${highlight ? "bg-indigo-50 ring-indigo-200" : "bg-white ring-slate-200"}`}
    >
      <h2 className="font-semibold text-slate-900">{highlight ? "You've been invited to a group" : "Join a group"}</h2>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Group code</span>
        <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="MAPLE-427" className={`${input} font-mono uppercase`} />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Your name (as others will see it)</span>
        <input required maxLength={30} value={memberName} onChange={(e) => setMemberName(e.target.value)} className={input} />
      </label>
      <button type="submit" disabled={busy} className={primary}>
        {busy ? "Joining…" : "Join group"}
      </button>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </form>
  );
}
