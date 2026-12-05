"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "./api";

export default function TopBar({ name, children }: { name: string; children?: React.ReactNode }) {
  const router = useRouter();
  async function switchUser() {
    await api("/api/session", { method: "DELETE" });
    router.push("/");
    router.refresh();
  }
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
        <Link href="/" className="font-bold tracking-tight">Ajaia Docs</Link>
        <div className="flex min-w-0 flex-1 items-center gap-3">{children}</div>
        <span className="hidden text-sm text-neutral-600 sm:inline">Signed in as <b>{name}</b></span>
        <button onClick={switchUser} className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm hover:border-accent">
          Switch user
        </button>
      </div>
    </header>
  );
}
