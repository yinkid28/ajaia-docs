# AI Workflow Note

## Tools Used

- **Claude (Anthropic):** I used Claude as a coding assistant to help with planning, writing code, debugging, creating tests, and checking the application.
- **Vercel and Neon:** Used for deployment and database hosting.

## How I Used AI

I started by reading the assignment and coming up with my own plan. I decided to use Next.js, TypeScript, and Tailwind CSS, with an existing rich-text editor. I also planned to use simulated users and support `.txt` and `.md` file uploads.

Before writing the code, I asked Claude to review my plan and point out anything I might have missed. This helped me identify some important things, especially the need for a proper database for deployment and the need to handle document permissions on the server.

I then used Claude to help build the application step by step. I reviewed the code, ran it, and checked the results as we progressed.

## Where AI Helped Me

- Setting up the project structure, API routes, and database.
- Building the editor and autosave functionality.
- Writing automated tests.
- Identifying errors and suggesting possible fixes.
- Preparing some of the project documentation.

## What I Changed or Fixed

- I changed the document storage format from TipTap JSON to HTML so imported Markdown and the editor could use the same format.
- I encountered an issue where the database folder wasn't created on the first run, causing the page to crash. I checked the server logs, found the cause, and fixed it by creating the folder first.
- I fixed an issue with time display on the deployed application because the server was using UTC instead of the expected local time.
- I made sure users cannot access documents that haven't been shared with them. Such documents return a "not found" response.

## How I Tested the Application

- Ran the automated tests using `npm test` and confirmed that all 15 tests passed.
- Tested the document creation, editing, saving, and sharing process.
- Checked that formatting and document titles remained after refreshing the page.
- Tested file uploads, including invalid files and Markdown imports.
- Tested sharing with different users to confirm that only users with permission could access a document.
- Manually checked the deployed application and tested how it looked on a smaller screen.
- Reviewed the access-control code to make sure the sharing restrictions were properly implemented.

## Final Thoughts

AI helped me save time, especially with setting up the project, writing code, and debugging. However, I still had to review the suggestions, make decisions about what to change, and test the application to make sure everything worked as expected.