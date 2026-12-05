"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { DocDetail } from "@/lib/documents";
import TopBar from "./TopBar";
import SharePanel from "./SharePanel";
import { api, jsonInit } from "./api";

type SaveState = "saved" | "dirty" | "saving" | "error";
const AUTOSAVE_MS = 800;

export default function DocEditor({
  doc,
  userName,
  shareCandidates,
}: {
  doc: DocDetail;
  userName: string;
  shareCandidates: { id: string; name: string; email: string }[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(doc.title);
  const [savedTitle, setSavedTitle] = useState(doc.title);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState(doc.updatedAt);
  const [showShare, setShowShare] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<string | null>(null); // latest unsaved HTML
  const inFlight = useRef(false);

  // Sends the latest content. If more edits arrive while saving, saves again after.
  const flush = useCallback(async () => {
    if (inFlight.current || pending.current === null) return;
    const html = pending.current;
    pending.current = null;
    inFlight.current = true;
    setSaveState("saving");
    try {
      const res = await api<{ updatedAt: string }>(`/api/documents/${doc.id}`, jsonInit("PATCH", { content: html }));
      setSavedAt(res.updatedAt);
      setSaveError(null);
      setSaveState(pending.current === null ? "saved" : "dirty");
    } catch (e) {
      if (pending.current === null) pending.current = html; // keep it for the retry
      setSaveError((e as Error).message);
      setSaveState("error");
    } finally {
      inFlight.current = false;
      if (pending.current !== null) {
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(flush, AUTOSAVE_MS * 3);
      }
    }
  }, [doc.id]);

  const editor = useEditor({
    immediatelyRender: false, // avoids a server/client mismatch in Next.js
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false } }),
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: doc.content,
    editorProps: { attributes: { class: "doc-body", "aria-label": "Document content" } },
    onUpdate: ({ editor }) => {
      pending.current = editor.getHTML();
      setSaveState("dirty");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, AUTOSAVE_MS);
    },
  });

  // Warn before leaving with unsaved changes, and try a last save on the way out.
  useEffect(() => {
    const onLeave = (e: BeforeUnloadEvent) => {
      if (pending.current !== null || inFlight.current) {
        fetch(`/api/documents/${doc.id}`, { ...jsonInit("PATCH", { content: pending.current ?? "" }), keepalive: true });
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("beforeunload", onLeave);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [doc.id]);

  async function saveTitle() {
    const next = title.replace(/\s+/g, " ").trim();
    if (next === savedTitle) return setTitle(savedTitle);
    try {
      await api(`/api/documents/${doc.id}`, jsonInit("PATCH", { title: next }));
      setSavedTitle(next);
      setTitle(next);
      setTitleError(null);
    } catch (e) {
      setTitleError((e as Error).message);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete “${savedTitle}”? This can't be undone.`)) return;
    try {
      await api(`/api/documents/${doc.id}`, { method: "DELETE" });
      router.push("/");
      router.refresh();
    } catch (e) {
      setSaveError((e as Error).message);
    }
  }

  const status =
    saveState === "saving" ? "Saving…"
    : saveState === "dirty" ? "Unsaved changes"
    : saveState === "error" ? "Couldn't save. Retrying…"
    : `Saved ${new Date(savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;

  return (
    <>
      <TopBar name={userName}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={saveTitle}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            if (e.key === "Escape") { setTitle(savedTitle); setTitleError(null); }
          }}
          aria-label="Document title"
          maxLength={120}
          className="min-w-0 flex-1 truncate rounded-md border border-transparent bg-transparent px-2 py-1 font-semibold hover:border-line focus:border-accent focus:bg-white"
        />
        <span aria-live="polite" className={`hidden shrink-0 text-sm md:inline ${saveState === "error" ? "text-red-700" : "text-neutral-500"}`}>
          {status}
        </span>
      </TopBar>

      <div className="sticky top-14 z-10 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-2">
          <Toolbar editor={editor} />
          <div className="ml-auto flex items-center gap-2">
            {doc.role === "owner" ? (
              <>
                <button onClick={() => setShowShare((s) => !s)} aria-expanded={showShare}
                  className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-white hover:brightness-110">
                  Share
                </button>
                <button onClick={remove} className="rounded-lg border border-line px-3 py-1.5 text-sm hover:border-red-400 hover:text-red-700">
                  Delete
                </button>
              </>
            ) : (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
                Shared with you by {doc.ownerName} · you can edit
              </span>
            )}
          </div>
        </div>
      </div>

      {(titleError || saveError) && (
        <p role="alert" className="mx-auto mt-3 max-w-3xl px-4 text-sm text-red-700">{titleError ?? saveError}</p>
      )}

      <main className="mx-auto flex max-w-5xl gap-6 px-4 py-6">
        <article className="mx-auto w-full max-w-3xl rounded-xl border border-line bg-white px-6 py-8 shadow-sm sm:px-12 sm:py-12">
          <EditorContent editor={editor} />
        </article>
        {showShare && doc.role === "owner" && (
          <SharePanel docId={doc.id} initial={doc.sharedWith} candidates={shareCandidates} onClose={() => setShowShare(false)} />
        )}
      </main>
      <p className="pb-10 text-center text-sm text-neutral-500 md:hidden" aria-hidden>{status}</p>
    </>
  );
}

function Toolbar({ editor }: { editor: Editor | null }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e && {
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        h1: e.isActive("heading", { level: 1 }),
        h2: e.isActive("heading", { level: 2 }),
        h3: e.isActive("heading", { level: 3 }),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
      },
  });
  if (!editor || !s) return <div className="h-8" />;
  const chain = () => editor.chain().focus();
  const block = s.h1 ? "1" : s.h2 ? "2" : s.h3 ? "3" : "p";

  return (
    <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Formatting">
      <select
        value={block}
        onChange={(e) => {
          const v = e.target.value;
          if (v === "p") chain().setParagraph().run();
          else chain().setHeading({ level: Number(v) as 1 | 2 | 3 }).run();
        }}
        aria-label="Text style"
        className="h-8 rounded-md border border-line bg-white px-2 text-sm"
      >
        <option value="p">Normal text</option>
        <option value="1">Heading 1</option>
        <option value="2">Heading 2</option>
        <option value="3">Heading 3</option>
      </select>
      <Sep />
      <Btn label="Bold (Ctrl/Cmd+B)" active={s.bold} onClick={() => chain().toggleBold().run()}><b>B</b></Btn>
      <Btn label="Italic (Ctrl/Cmd+I)" active={s.italic} onClick={() => chain().toggleItalic().run()}><i>I</i></Btn>
      <Btn label="Underline (Ctrl/Cmd+U)" active={s.underline} onClick={() => chain().toggleUnderline().run()}><u>U</u></Btn>
      <Sep />
      <Btn label="Bulleted list" active={s.bullet} onClick={() => chain().toggleBulletList().run()}>• List</Btn>
      <Btn label="Numbered list" active={s.ordered} onClick={() => chain().toggleOrderedList().run()}>1. List</Btn>
      <Sep />
      <Btn label="Undo" disabled={!s.canUndo} onClick={() => chain().undo().run()}>↺</Btn>
      <Btn label="Redo" disabled={!s.canRedo} onClick={() => chain().redo().run()}>↻</Btn>
    </div>
  );
}

function Btn(props: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={props.label}
      aria-label={props.label}
      aria-pressed={props.active}
      disabled={props.disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the editor's selection
      onClick={props.onClick}
      className={`h-8 min-w-8 rounded-md px-2 text-sm transition disabled:opacity-40 ${
        props.active ? "bg-accent-soft text-accent" : "hover:bg-neutral-100"
      }`}
    >
      {props.children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-5 w-px bg-line" aria-hidden />;
