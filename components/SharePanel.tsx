"use client";

import { useState } from "react";
import { api, jsonInit } from "./api";

type U = { id: string; name: string; email: string };

export default function SharePanel({
  docId,
  initial,
  candidates,
  onClose,
}: {
  docId: string;
  initial: U[];
  candidates: U[];
  onClose: () => void;
}) {
  const [sharedWith, setSharedWith] = useState(initial);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function share(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ sharedWith: U[] }>(`/api/documents/${docId}/shares`, jsonInit("POST", { email }));
      setSharedWith(res.sharedWith);
      setEmail("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function revoke(userId: string) {
    setError(null);
    try {
      const res = await api<{ sharedWith: U[] }>(
        `/api/documents/${docId}/shares?userId=${encodeURIComponent(userId)}`,
        { method: "DELETE" },
      );
      setSharedWith(res.sharedWith);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const available = candidates.filter((c) => !sharedWith.some((s) => s.id === c.id));

  return (
    <aside
      aria-label="Sharing"
      className="fixed inset-x-0 bottom-0 z-20 rounded-t-2xl border border-line bg-white p-5 shadow-xl md:static md:h-fit md:w-80 md:shrink-0 md:rounded-xl md:shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Share</h2>
        <button onClick={onClose} className="text-sm text-neutral-500 hover:text-ink">Close</button>
      </div>
      <p className="mt-1 text-sm text-neutral-600">People you add can open and edit this document. Only you can share or delete it.</p>

      <form onSubmit={share} className="mt-4 flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          list="share-candidates"
          aria-label="Email to share with"
          className="min-w-0 flex-1 rounded-lg border border-line px-3 py-1.5 text-sm focus:border-accent"
        />
        <datalist id="share-candidates">
          {available.map((c) => <option key={c.id} value={c.email}>{c.name}</option>)}
        </datalist>
        <button disabled={busy} className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? "Adding…" : "Add"}
        </button>
      </form>
      {available.length > 0 && (
        <p className="mt-2 text-xs text-neutral-500">Test accounts: {available.map((c) => c.email).join(", ")}</p>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}

      <h3 className="mt-5 text-sm font-semibold text-neutral-700">People with access</h3>
      <ul className="mt-2 space-y-2 text-sm">
        <li className="text-neutral-600">You (owner)</li>
        {sharedWith.map((u) => (
          <li key={u.id} className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate">{u.name} <span className="text-neutral-500">· {u.email}</span></span>
            <button onClick={() => revoke(u.id)} className="text-red-700 hover:underline">Remove</button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
