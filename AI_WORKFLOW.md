# AI workflow note

> DRAFT: Adeyinka, rewrite this in your own words before submitting. Keep only what's true for you.

## Tools used

- **Claude (Anthropic)** as a pair programmer: planning, writing most of the code, writing tests, and running browser checks.
- **Vercel + Neon** for deployment (not AI, but chosen with AI help).

## How I used it

I read the brief and wrote my own plan first: Next.js + TypeScript + Tailwind, an existing rich-text editor, simulated users, `.txt`/`.md` upload, and cutting real-time collaboration, comments and version history. I then asked Claude to review the plan before any code was written. It pointed out gaps I then decided on:

- I hadn't named a specific database. A local SQLite file wouldn't survive on Vercel, so I chose Postgres (Neon in production, PGlite locally).
- My planned test (create and save a document) mostly tested the database library. I changed it to test the sharing rules, which is the logic with real consequences if it's wrong.
- Exactly how mocked users would work, and that access must be checked on the server, not only hidden in the UI.

After that, Claude wrote the code in steps, and I ran, read and tested each part.

## Where AI materially sped things up

- Setting up the project, API routes and database layer in minutes instead of hours.
- Writing the editor toolbar and autosave logic.
- Writing tests, including a full sharing-flow test against a real in-memory Postgres.
- Drafting this documentation from what was actually built.

## What I changed or rejected

- **Changed the content format** from TipTap JSON to HTML, so imported Markdown and the editor use the same format.
- **Fixed a first-run crash.** The AI-written database code assumed the local database folder existed. The page crashed on first run; I checked the server logs, found the cause, and fixed it by creating the folder first.
- **Fixed wrong times on the live site.** Times were formatted on the server, which runs in UTC on Vercel, so they would show the wrong hour for users in Lagos. They're now formatted in the browser.
- **Hiding forbidden documents.** I made sure documents a user can't access return "not found" rather than revealing they exist.

## How I verified correctness and quality

- 15 automated tests (`npm test`), all passing.
- A browser script that ran the whole flow: Ada creates a formatted document and shares it, the formatting and title survive a reload, a bad upload is rejected, a `.md` import keeps its headings and lists, Bayo sees it under "Shared with me" without the Share button, and Chidi gets "not found" both in the page and when calling the API directly.
- Manual testing on the live deployment and on a phone-sized screen.
- Reading the access-control code myself (`lib/access.ts`, `lib/documents.ts`), since that's where a mistake would matter most.
