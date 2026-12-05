import { describe, expect, it } from "vitest";
import { checkUpload, cleanTitle, titleFromFilename } from "@/lib/validation";
import { markdownToHtml, textToHtml } from "@/lib/importFile";

describe("upload validation", () => {
  it("accepts .txt and .md files up to 1 MB", () => {
    expect(checkUpload("notes.txt", 10)).toEqual({ ok: true, value: ".txt" });
    expect(checkUpload("README.MD", 1_000_000)).toEqual({ ok: true, value: ".md" });
  });

  it("rejects other types, empty files, and large files", () => {
    expect(checkUpload("report.docx", 10).ok).toBe(false);
    expect(checkUpload("script.md.exe", 10).ok).toBe(false);
    expect(checkUpload("empty.txt", 0).ok).toBe(false);
    expect(checkUpload("big.md", 1_000_001).ok).toBe(false);
  });

  it("names the new document after the file", () => {
    expect(titleFromFilename("Q3 plan.md")).toBe("Q3 plan");
    expect(titleFromFilename(".md")).toBe("Imported document");
  });
});

describe("file import keeps structure", () => {
  it("turns markdown headings, bold and lists into HTML", () => {
    const html = markdownToHtml("# Title\n\nSome **bold** text\n\n- one\n- two");
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<ul>");
  });

  it("turns plain text into escaped paragraphs", () => {
    expect(textToHtml("Hello <b>\nworld\n\nSecond")).toBe("<p>Hello &lt;b&gt;<br>world</p><p>Second</p>");
  });
});

describe("titles", () => {
  it("trims, collapses spaces and rejects empty titles", () => {
    expect(cleanTitle("  My   doc ")).toEqual({ ok: true, value: "My doc" });
    expect(cleanTitle("   ").ok).toBe(false);
    expect(cleanTitle(42).ok).toBe(false);
  });
});
