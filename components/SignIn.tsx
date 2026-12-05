"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, jsonInit } from "./api";

type U = { id: string; name: string; email: string };

export default function SignIn({ users }: { users: U[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function signIn(id: string) {
    setBusy(id);
    setError(null);
    try {
      await api("/api/session", jsonInit("POST", { userId: id }));
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-3xl font-bold tracking-tight">Ajaia Docs</h1>
      <p className="mt-2 text-neutral-600">
        Choose a test account to continue. Sign-in is simulated for this demo, so there are no passwords.
      </p>
      <ul className="mt-8 space-y-3">
        {users.map((u) => (
          <li key={u.id}>
            <button
              onClick={() => signIn(u.id)}
              disabled={busy !== null}
              className="flex w-full items-center gap-4 rounded-xl border border-line bg-white px-4 py-3 text-left transition hover:border-accent disabled:opacity-60"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-soft font-semibold text-accent">
                {u.name[0]}
              </span>
              <span>
                <span className="block font-semibold">{u.name}</span>
                <span className="block text-sm text-neutral-500">{u.email}</span>
              </span>
              {busy === u.id && <span className="ml-auto text-sm text-neutral-500">Signing in…</span>}
            </button>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      <p className="mt-8 text-sm text-neutral-500">
        Tip: sign in as one user, share a document, then switch user to see it under “Shared with me”.
      </p>
    </main>
  );
}
