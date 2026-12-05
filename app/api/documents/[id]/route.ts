import { NextResponse } from "next/server";
import { AppError, deleteDocument, getDocument, updateDocument } from "@/lib/documents";
import { readJson, withUser } from "@/lib/http";
import { checkContent, cleanTitle } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withUser(async (user, _req: Request, { params }: Ctx) => {
  const { id } = await params;
  return NextResponse.json(await getDocument(user.id, id));
});

// Rename and/or save content. Both fields are optional; at least one is required.
export const PATCH = withUser(async (user, req: Request, { params }: Ctx) => {
  const { id } = await params;
  const body = await readJson(req);
  const changes: { title?: string; content?: string } = {};
  if (body.title !== undefined) {
    const t = cleanTitle(body.title);
    if (!t.ok) throw new AppError(400, t.error);
    changes.title = t.value;
  }
  if (body.content !== undefined) {
    const c = checkContent(body.content);
    if (!c.ok) throw new AppError(400, c.error);
    changes.content = c.value;
  }
  if (changes.title === undefined && changes.content === undefined) {
    throw new AppError(400, "Nothing to update. Send a title and/or content.");
  }
  return NextResponse.json(await updateDocument(user.id, id, changes));
});

export const DELETE = withUser(async (user, _req: Request, { params }: Ctx) => {
  const { id } = await params;
  await deleteDocument(user.id, id);
  return NextResponse.json({ ok: true });
});
