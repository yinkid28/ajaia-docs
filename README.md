# Ajaia Docs

A lightweight collaborative document editor, inspired by Google Docs and scoped for a 4-hour build.

- **Live app:** https://ajaia-docs-five-khaki.vercel.app/
- **Source:** https://github.com/yinkid28/ajaia-docs

## What it does

- **Documents:** create, rename, edit, delete (owner only), and reopen later. Changes autosave about a second after you stop typing, with a "Saving... / Saved" indicator and automatic retry if a save fails.
- **Rich text:** bold, italic, underline, Heading 1 to 3, bulleted and numbered lists, undo/redo. Keyboard shortcuts work (Cmd/Ctrl+B, I, U).
- **File import:** upload a **.txt** or **.md** file (max 1 MB) and it becomes a new editable document. Markdown headings, bold, italics and lists are kept. Other file types are rejected with a clear message, both in the browser and on the server.
- **Sharing:** the owner shares a document by email. Shared users can open and edit it; only the owner can share, unshare or delete. The home page separates **My documents** from **Shared with me**, and shared documents show who shared them.
- **Persistence:** documents and sharing are stored in Postgres, and formatting is preserved as HTML.

## Test accounts

Sign-in is simulated (no passwords). Choose one of these on the start screen:

| Name | Email |
|---|---|
| Ada Okafor | ada@example.com |
| Bayo Adeyemi | bayo@example.com |
| Chidi Nwosu | chidi@example.com |

**To review sharing:** sign in as Ada, create a document, click **Share** and add `bayo@example.com`. Click **Switch user** and choose Bayo: he sees it under "Shared with me" and can edit it. Then switch to Chidi, who can't see it. Opening its link as Chidi shows "Document not available".

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 15 tests
```

No database setup is needed. If `DATABASE_URL` is not set, the app uses **PGlite** (real Postgres compiled to WebAssembly), stored in `.data/`. Delete that folder to start fresh.

To use a hosted Postgres instead, copy `.env.example` to `.env.local` and set `DATABASE_URL`.

## Deploy (how the live app runs)

1. Import the GitHub repo into Vercel (framework: Next.js, default settings).
2. In the Vercel project, open **Storage**, choose **Create Database**, then **Neon** (free tier), and connect it. This sets `DATABASE_URL`.
3. Redeploy. Tables and the three test users are created automatically on first request.

## Project layout

```
app/                 pages and API routes (Next.js App Router)
  api/documents      list, create, read, update, delete, share
  api/upload         .txt / .md import
  api/session        mocked sign-in / switch user
components/          editor, toolbar, share panel, lists
lib/access.ts        who can do what (pure functions, unit tested)
lib/documents.ts     all database reads/writes, each checked against access.ts
lib/db.ts            Postgres connection (Neon in production, PGlite locally) + schema
lib/validation.ts    title, content and upload checks
lib/importFile.ts    .md / .txt to HTML
tests/               Vitest: access rules, upload/import, full sharing flow on a real Postgres
```

See **ARCHITECTURE.md** for decisions and tradeoffs, and **AI_WORKFLOW.md** for how AI tools were used.
