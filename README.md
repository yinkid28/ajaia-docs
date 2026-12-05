# Ajaia Docs

A lightweight collaborative document editor: create, edit and format documents, import `.txt`/`.md` files, and share documents with other users.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and pick a test account. No database setup is needed: without `DATABASE_URL`, the app uses PGlite (Postgres compiled to WebAssembly), stored in `.data/`.

Run the tests:

```bash
npm test
```

(Full docs to follow.)
