import { NextResponse } from "next/server";
import { createDocument, listDocuments, AppError } from "@/lib/documents";
import { readJson, withUser } from "@/lib/http";
import { cleanTitle } from "@/lib/validation";

export const GET = withUser(async (user) => NextResponse.json(await listDocuments(user.id)));

export const POST = withUser(async (user, req: Request) => {
  const body = await readJson(req);
  const title = cleanTitle(body.title ?? "Untitled document");
  if (!title.ok) throw new AppError(400, title.error);
  const id = await createDocument(user.id, title.value);
  return NextResponse.json({ id }, { status: 201 });
});
