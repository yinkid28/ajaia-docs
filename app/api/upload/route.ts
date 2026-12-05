import { NextResponse } from "next/server";
import { AppError, createDocument } from "@/lib/documents";
import { withUser } from "@/lib/http";
import { fileToHtml } from "@/lib/importFile";
import { checkContent, checkUpload, titleFromFilename } from "@/lib/validation";

// Upload a .txt or .md file; it becomes a new document owned by the uploader.
export const POST = withUser(async (user, req: Request) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new AppError(400, "Choose a file to upload.");

  const check = checkUpload(file.name, file.size);
  if (!check.ok) throw new AppError(400, check.error);

  const text = await file.text();
  if (text.includes("\u0000")) throw new AppError(400, "That file doesn't look like plain text.");

  const html = fileToHtml(check.value, text);
  const content = checkContent(html);
  if (!content.ok) throw new AppError(400, content.error);

  const id = await createDocument(user.id, titleFromFilename(file.name), content.value);
  return NextResponse.json({ id }, { status: 201 });
});
