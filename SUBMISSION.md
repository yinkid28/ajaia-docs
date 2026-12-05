# Submission: Ajaia AI-Native Full Stack Developer Assignment

**Candidate:** Adedayo Adeyinka Daniel (adeyinkaadedayo1024@gmail.com)

## Links

- **Google Drive folder:** https://drive.google.com/drive/folders/10KXRkW2Yn3axoSycbcbBjuTqohaQH40v
- **Live app:** https://ajaia-docs-five-khaki.vercel.app/
- **Source code:** https://github.com/yinkid28/ajaia-docs (also in the Drive folder as ajaia-docs-source.zip)
- **Walkthrough video:** https://youtu.be/TCVglXLMSfE

## Test accounts

There are no passwords. Choose an account on the start screen.

- Ada Okafor: ada@example.com
- Bayo Adeyemi: bayo@example.com
- Chidi Nwosu: chidi@example.com

To check sharing: sign in as Ada, create a document, click Share and add bayo@example.com. Then switch user to Bayo and the document will be under "Shared with me". Chidi can't see or open it.

## What's in the Drive folder

- ajaia-docs-source.zip: the full source code, with tests
- README.md: features, test accounts, local setup and deployment
- ARCHITECTURE.md: what I prioritized, decisions and tradeoffs, and what I cut
- AI_WORKFLOW.md: which AI tools I used, what I changed or rejected, and how I verified the work
- PROCESS.md: my working log during the assignment
- SUBMISSION.md: this file
- VIDEO_URL.txt: link to the walkthrough video

## Run locally

    npm install
    npm run dev
    npm test

The app runs at http://localhost:3000 with no database setup needed. There are 15 tests.

## Status

**Working end to end:** create, rename, edit, autosave, reopen and delete documents; bold, italic, underline, headings, bulleted and numbered lists; importing .txt and .md files as new documents; sharing by email with a clear difference between owned and shared documents; access checks on the server; Postgres storage; live deployment; 15 automated tests.

**Not included (deliberate cuts):** real-time collaboration (the last save wins), a viewer-only role, comments, version history, export, real login, and .docx import.

**Next, with another 2 to 4 hours:** viewer and editor roles, a warning when someone else saved in between, Markdown or PDF export, real login, and .docx import.
