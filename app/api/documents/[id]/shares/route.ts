import { NextResponse } from "next/server";
import { AppError, getDocument, shareDocument, unshareDocument } from "@/lib/documents";
import { readJson, withUser } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

// Share with another user by email. Returns the updated list.
export const POST = withUser(async (user, req: Request, { params }: Ctx) => {
  const { id } = await params;
  const body = await readJson(req);
  if (typeof body.email !== "string" || !body.email.trim()) throw new AppError(400, "Enter an email address.");
  await shareDocument(user.id, id, body.email);
  return NextResponse.json({ sharedWith: (await getDocument(user.id, id)).sharedWith });
});

// Remove access: DELETE /api/documents/:id/shares?userId=...
export const DELETE = withUser(async (user, req: Request, { params }: Ctx) => {
  const { id } = await params;
  const target = new URL(req.url).searchParams.get("userId");
  if (!target) throw new AppError(400, "Missing userId.");
  await unshareDocument(user.id, id, target);
  return NextResponse.json({ sharedWith: (await getDocument(user.id, id)).sharedWith });
});
