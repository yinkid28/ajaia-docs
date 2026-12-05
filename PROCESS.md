# Process log: Ajaia AI-Native Full Stack Assessment

Started: 19:22 (Lagos time) | Deadline: 23:22

## My plan (written before any code)

My rough plan is to use Next.js with TypeScript and Tailwind CSS for the application, with a simple backend and persistent database. I'll use an existing rich-text editor library rather than building an editor from scratch.
I'll keep authentication simple using simulated or seeded users, implement basic document ownership and sharing, and support .txt and .md file uploads initially.
For testing, I'll verify that documents can be created, saved, and retrieved correctly. I'll prioritize the core editing, persistence, and sharing workflows, while leaving advanced features like real-time collaboration, comments, and version history out of scope.
My main goal is to deliver a functional, easy-to-use application with a clear structure rather than trying to recreate all of Google Docs within the time limit.

## Plan review with AI (19:28)

Asked Claude to review the plan. Changes I made after the review:
- Named the database: Postgres (Neon in production, PGlite locally), because a local SQLite file wouldn't survive on Vercel.
- Changed the test focus from "create and save" to the sharing rules (owner, shared user, blocked user).
- Mocked users: 3 seeded accounts with a "Sign in as" screen, with access checked on the server.
- Editor: TipTap.

## Development Process

* I changed the way document content is stored from TipTap JSON to HTML so that imported Markdown and the editor could use the same format.
* I encountered an issue where the database folder wasn't created on the first run, causing the page to crash. I checked the server logs, identified the problem, and fixed it by creating the folder before initializing the database.
* I made sure that documents users don't own or have access to return a "not found" response instead of revealing that the documents exist.
* I tested the main sharing flow: Ada created and shared a document, Bayo could access it, while Chidi was denied access.
* Deployed to Vercel with a Neon database (~19:59): https://ajaia-docs-five-khaki.vercel.app/
* Fixed times on the home page showing in UTC on the live site; they now show in the viewer's time zone.
