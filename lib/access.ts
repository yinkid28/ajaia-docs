/*
  Access rules for documents, kept as plain functions with no database calls
  so they can be unit tested on their own (see tests/access.test.ts).

  The model is deliberately simple:
  - Every document has exactly one owner.
  - The owner can share it with other users. A shared user can open and edit it.
  - Only the owner can share, unshare, or delete.
  - Anyone else gets no access at all (the API answers 404, so it doesn't
    reveal that the document exists).
*/

export type Role = "owner" | "editor";

export interface DocAccessInput {
  ownerId: string;
  sharedWith: string[]; // user ids the owner has shared with
}

export function roleFor(userId: string | null | undefined, doc: DocAccessInput): Role | null {
  if (!userId) return null;
  if (doc.ownerId === userId) return "owner";
  if (doc.sharedWith.includes(userId)) return "editor";
  return null;
}

export function canView(userId: string | null | undefined, doc: DocAccessInput): boolean {
  return roleFor(userId, doc) !== null;
}

export function canEdit(userId: string | null | undefined, doc: DocAccessInput): boolean {
  return roleFor(userId, doc) !== null;
}

export function canManageSharing(userId: string | null | undefined, doc: DocAccessInput): boolean {
  return roleFor(userId, doc) === "owner";
}

export function canDelete(userId: string | null | undefined, doc: DocAccessInput): boolean {
  return roleFor(userId, doc) === "owner";
}

/** Checks a share request before it touches the database. Returns an error message or null. */
export function validateShare(
  actingUserId: string,
  doc: DocAccessInput,
  targetUserId: string | null,
): string | null {
  if (!canManageSharing(actingUserId, doc)) return "Only the owner can share this document.";
  if (!targetUserId) return "No user found with that email.";
  if (targetUserId === doc.ownerId) return "You already own this document.";
  if (doc.sharedWith.includes(targetUserId)) return "This document is already shared with that user.";
  return null;
}
