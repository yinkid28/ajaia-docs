import "server-only";
import { randomUUID } from "node:crypto";
import { query } from "./db";
import { canDelete, canEdit, canManageSharing, roleFor, validateShare, type Role } from "./access";

/*
  All document reads and writes go through here, and every function takes the
  acting user's id and checks access with the rules in access.ts. The API
  routes never touch the database directly, so there is one place to get
  permissions right.
*/

export class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export interface DocSummary {
  id: string;
  title: string;
  updatedAt: string;
  ownerName: string;
  role: Role;
}

export interface DocDetail {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  ownerId: string;
  ownerName: string;
  role: Role;
  sharedWith: { id: string; name: string; email: string }[];
}

interface DocRow {
  id: string;
  owner_id: string;
  owner_name: string;
  title: string;
  content: string;
  updated_at: string | Date;
}

const iso = (d: string | Date) => new Date(d).toISOString();

async function loadForAccess(docId: string) {
  const rows = await query<DocRow>(
    `SELECT d.id, d.owner_id, u.name AS owner_name, d.title, d.content, d.updated_at
       FROM documents d JOIN users u ON u.id = d.owner_id
      WHERE d.id = $1`,
    [docId],
  );
  const doc = rows[0];
  if (!doc) return null;
  const shares = await query<{ id: string; name: string; email: string }>(
    `SELECT u.id, u.name, u.email
       FROM document_shares s JOIN users u ON u.id = s.user_id
      WHERE s.document_id = $1 ORDER BY u.name`,
    [docId],
  );
  return { doc, shares, access: { ownerId: doc.owner_id, sharedWith: shares.map((s) => s.id) } };
}

// "Not found" for both missing and forbidden documents, so ids can't be probed.
const notFound = () => new AppError(404, "Document not found, or you don't have access to it.");

export async function listDocuments(userId: string): Promise<{ owned: DocSummary[]; shared: DocSummary[] }> {
  const owned = await query<DocRow>(
    `SELECT d.id, d.title, d.updated_at, u.name AS owner_name
       FROM documents d JOIN users u ON u.id = d.owner_id
      WHERE d.owner_id = $1 ORDER BY d.updated_at DESC`,
    [userId],
  );
  const shared = await query<DocRow>(
    `SELECT d.id, d.title, d.updated_at, u.name AS owner_name
       FROM document_shares s
       JOIN documents d ON d.id = s.document_id
       JOIN users u ON u.id = d.owner_id
      WHERE s.user_id = $1 ORDER BY d.updated_at DESC`,
    [userId],
  );
  const map = (role: Role) => (r: DocRow): DocSummary => ({
    id: r.id,
    title: r.title,
    updatedAt: iso(r.updated_at),
    ownerName: r.owner_name,
    role,
  });
  return { owned: owned.map(map("owner")), shared: shared.map(map("editor")) };
}

export async function getDocument(userId: string, docId: string): Promise<DocDetail> {
  const found = await loadForAccess(docId);
  if (!found) throw notFound();
  const role = roleFor(userId, found.access);
  if (!role) throw notFound();
  return {
    id: found.doc.id,
    title: found.doc.title,
    content: found.doc.content,
    updatedAt: iso(found.doc.updated_at),
    ownerId: found.doc.owner_id,
    ownerName: found.doc.owner_name,
    role,
    sharedWith: found.shares,
  };
}

export async function createDocument(userId: string, title: string, content = ""): Promise<string> {
  const id = randomUUID();
  await query("INSERT INTO documents (id, owner_id, title, content) VALUES ($1, $2, $3, $4)", [
    id,
    userId,
    title,
    content,
  ]);
  return id;
}

export async function updateDocument(
  userId: string,
  docId: string,
  changes: { title?: string; content?: string },
): Promise<{ updatedAt: string }> {
  const found = await loadForAccess(docId);
  if (!found || !canEdit(userId, found.access)) throw notFound();
  const rows = await query<{ updated_at: string | Date }>(
    `UPDATE documents
        SET title = COALESCE($2, title),
            content = COALESCE($3, content),
            updated_at = now()
      WHERE id = $1
  RETURNING updated_at`,
    [docId, changes.title ?? null, changes.content ?? null],
  );
  return { updatedAt: iso(rows[0].updated_at) };
}

export async function deleteDocument(userId: string, docId: string): Promise<void> {
  const found = await loadForAccess(docId);
  if (!found || !canDelete(userId, found.access)) {
    if (found && canEdit(userId, found.access)) throw new AppError(403, "Only the owner can delete this document.");
    throw notFound();
  }
  await query("DELETE FROM documents WHERE id = $1", [docId]);
}

export async function shareDocument(userId: string, docId: string, email: string) {
  const found = await loadForAccess(docId);
  if (!found || !canEdit(userId, found.access)) throw notFound();
  const target = await query<{ id: string }>("SELECT id FROM users WHERE lower(email) = lower($1)", [email.trim()]);
  const error = validateShare(userId, found.access, target[0]?.id ?? null);
  if (error) throw new AppError(error.startsWith("Only the owner") ? 403 : 400, error);
  await query("INSERT INTO document_shares (document_id, user_id) VALUES ($1, $2)", [docId, target[0].id]);
}

export async function unshareDocument(userId: string, docId: string, targetUserId: string) {
  const found = await loadForAccess(docId);
  if (!found || !canEdit(userId, found.access)) throw notFound();
  if (!canManageSharing(userId, found.access)) throw new AppError(403, "Only the owner can change sharing.");
  await query("DELETE FROM document_shares WHERE document_id = $1 AND user_id = $2", [docId, targetUserId]);
}
