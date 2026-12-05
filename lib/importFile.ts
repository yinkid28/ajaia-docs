import { marked } from "marked";

/*
  Converts an uploaded file into HTML the editor can open.
  - .md  -> rendered with `marked` (headings, bold, italics, lists carry over)
  - .txt -> each blank-line-separated block becomes a paragraph; single line
            breaks are kept as <br>

  The HTML is only ever loaded into the TipTap editor, which rebuilds it
  against its own schema. Anything it doesn't support (scripts, iframes,
  inline event handlers) is dropped there, and the app never injects stored
  HTML into the page directly.
*/

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function textToHtml(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function markdownToHtml(md: string): string {
  return marked.parse(md.replace(/\r\n?/g, "\n"), { async: false, gfm: true }) as string;
}

export function fileToHtml(ext: ".txt" | ".md", text: string): string {
  return ext === ".md" ? markdownToHtml(text) : textToHtml(text);
}
