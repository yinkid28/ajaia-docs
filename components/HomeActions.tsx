"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { api, jsonInit } from "./api";

export default function HomeActions() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"new" | "upload" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function createDoc() {
    setBusy("new");
    setError(null);
    try {
      const { id } = await api<{ id: string }>("/api/documents", jsonInit("POST", { title: "Untitled document" }));
      router.push(`/doc/${id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    }
  }

  async function upload(file: File) {
    setBusy("upload");
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const { id } = await api<{ id: string }>("/api/upload", { method: "POST", body: form });
      router.push(`/doc/${id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <button
          onClick={createDoc}
          disabled={busy !== null}
          className="rounded-lg bg-accent px-4 py-2 font-semibold text-white hover:brightness-110 disabled:opacity-60"
        >
          {busy === "new" ? "Creating…" : "New document"}
        </button>
        <button
          onClick={() => fileInput.current?.click()}
          disabled={busy !== null}
          className="rounded-lg border border-line bg-white px-4 py-2 font-semibold hover:border-accent disabled:opacity-60"
        >
          {busy === "upload" ? "Importing…" : "Import a file"}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".txt,.md,text/plain,text/markdown"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
      </div>
      <p className="mt-2 text-sm text-neutral-500">
        Import turns a <b>.txt</b> or <b>.md</b> file (up to 1 MB) into a new editable document. Markdown headings, bold,
        italics and lists are kept.
      </p>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
