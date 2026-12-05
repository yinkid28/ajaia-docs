/* Input checks shared by the API routes. Pure functions, so they are easy to test. */

export const TITLE_MAX = 120;
export const CONTENT_MAX_BYTES = 1_000_000; // ~1 MB of HTML per document
export const UPLOAD_MAX_BYTES = 1_000_000; // 1 MB per uploaded file
export const UPLOAD_EXTENSIONS = [".txt", ".md"] as const;

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export function cleanTitle(input: unknown): Result<string> {
  if (typeof input !== "string") return { ok: false, error: "Title must be text." };
  const title = input.replace(/\s+/g, " ").trim();
  if (title.length === 0) return { ok: false, error: "Title can't be empty." };
  if (title.length > TITLE_MAX) return { ok: false, error: `Title must be ${TITLE_MAX} characters or fewer.` };
  return { ok: true, value: title };
}

export function checkContent(input: unknown): Result<string> {
  if (typeof input !== "string") return { ok: false, error: "Content must be text." };
  if (new TextEncoder().encode(input).length > CONTENT_MAX_BYTES) {
    return { ok: false, error: "This document is too large to save (limit is about 1 MB)." };
  }
  return { ok: true, value: input };
}

export function checkUpload(name: string, size: number): Result<".txt" | ".md"> {
  const lower = name.toLowerCase();
  const ext = UPLOAD_EXTENSIONS.find((e) => lower.endsWith(e));
  if (!ext) return { ok: false, error: "Only .txt and .md files are supported." };
  if (size === 0) return { ok: false, error: "That file is empty." };
  if (size > UPLOAD_MAX_BYTES) return { ok: false, error: "Files must be 1 MB or smaller." };
  return { ok: true, value: ext };
}

/** Turns "meeting-notes_v2.md" into "meeting-notes_v2", for the new document's title. */
export function titleFromFilename(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").trim();
  return (base || "Imported document").slice(0, TITLE_MAX);
}
