# Architecture note

## Goal for the timebox

Ship one coherent product slice that works end to end and is deployed: create and edit formatted documents, import a file, share with another user, and have all of it survive a refresh. I chose depth in **editing, persistence and access control** over breadth.

## Stack

| Layer | Choice | Why |
|---|---|---|
| App | Next.js 16 (App Router) + TypeScript | One codebase for UI and API, deploys to Vercel with no config. |
| Styling | Tailwind CSS | Fast to build a clean, consistent UI. |
| Editor | TipTap 3 (ProseMirror) | Mature rich-text editor; bold/italic/underline/headings/lists out of the box. Building an editor was never in scope. |
| Database | Postgres: Neon in production, PGlite locally | Same SQL everywhere. Reviewers can run locally with zero setup; production uses a real hosted database (free tier). |
| Tests | Vitest | Quick setup, TypeScript-native. |

## Data model

```
users(id, name, email)                       -- 3 seeded test accounts
documents(id, owner_id, title, content, created_at, updated_at)
document_shares(document_id, user_id)        -- one row per person a doc is shared with
```

The schema is created on first request (`CREATE TABLE IF NOT EXISTS`), so there is no separate migration step for this scope.

## Key decisions and tradeoffs

**1. Content is stored as HTML.**
I first planned TipTap's JSON format, then switched to HTML: imported Markdown converts naturally to HTML, the editor reads and writes it with formatting intact, and it would make export easy later. Stored HTML is only ever loaded into TipTap, which rebuilds it against its own schema and drops anything it doesn't support (scripts, iframes, event handlers). The app never injects stored HTML into the page directly.

**2. Access control lives in one place and is enforced on the server.**
`lib/access.ts` holds the rules as small pure functions (owner, editor, or no access). `lib/documents.ts` is the only code that touches documents, and every function checks those rules before reading or writing. The UI hides buttons too, but that is for usability; it is not the security boundary.
Documents you can't access return **404, not 403**, so document ids can't be probed. The exception is a shared user trying an owner-only action, who gets a clear 403 message, since they already know the document exists.

**3. Simple sharing model: owner + editors.**
Shared users can view and edit. Only the owner can share, unshare or delete. A separate "viewer" role was a deliberate cut (see below).

**4. Mocked sign-in.**
The brief allows simulated users. Choosing an account sets an httpOnly cookie; every request re-checks the user against the database. In a real product this would be replaced by proper auth (e.g. Auth.js), and nothing else in the access logic would need to change.

**5. Autosave instead of a Save button.**
Edits save after about 800 ms of inactivity. Only one save runs at a time; edits made during a save are sent right after. On failure the content is kept and retried, and the status shows "Couldn't save. Retrying...". Leaving the page with unsaved changes triggers a browser warning and a last-chance save.

**6. File import creates a new document.**
Of the options in the brief, "upload a file and turn it into an editable document" is the most useful in a docs product. Only `.txt` and `.md` (1 MB or smaller) are accepted, checked on the server, not just in the browser. `.docx` was cut to keep the parsing surface small.

## What I deliberately left out

- **Real-time collaboration.** Two people editing the same document at the same moment: the last save wins. Real-time editing (e.g. Yjs + WebSockets) is a project of its own.
- **Viewer-only role**, comments, version history, export.
- **Real authentication**, as above.
- **.docx import.**

## Testing

- `tests/access.test.ts`: the permission rules (owner, shared user, stranger, signed out) and share validation.
- `tests/documents.test.ts`: the full flow against a real in-memory Postgres: create the document, check others are blocked, share it, let the shared user edit, check the shared user can't re-share or delete, check a stranger is blocked, then unshare and check access is removed.
- `tests/upload.test.ts`: file type/size validation and that Markdown structure survives import.
- Manually and with a browser script: the complete Ada, Bayo and Chidi flow, persistence after reload, upload errors, and the mobile layout.

## With another 2 to 4 hours

1. Viewer vs editor roles in the share dialog.
2. Conflict protection: send `updated_at` with each save and warn if someone else saved in between.
3. Export to Markdown/PDF.
4. Real auth (Auth.js with email magic links).
5. `.docx` import (mammoth.js).
