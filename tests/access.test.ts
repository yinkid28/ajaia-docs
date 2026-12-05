import { describe, expect, it } from "vitest";
import { canDelete, canEdit, canManageSharing, canView, roleFor, validateShare } from "@/lib/access";

// Ada owns the document and has shared it with Bayo. Chidi has no access.
const doc = { ownerId: "u_ada", sharedWith: ["u_bayo"] };

describe("document access rules", () => {
  it("gives the owner full control", () => {
    expect(roleFor("u_ada", doc)).toBe("owner");
    expect(canView("u_ada", doc)).toBe(true);
    expect(canEdit("u_ada", doc)).toBe(true);
    expect(canManageSharing("u_ada", doc)).toBe(true);
    expect(canDelete("u_ada", doc)).toBe(true);
  });

  it("lets a shared user open and edit, but not share or delete", () => {
    expect(roleFor("u_bayo", doc)).toBe("editor");
    expect(canView("u_bayo", doc)).toBe(true);
    expect(canEdit("u_bayo", doc)).toBe(true);
    expect(canManageSharing("u_bayo", doc)).toBe(false);
    expect(canDelete("u_bayo", doc)).toBe(false);
  });

  it("blocks a user it was never shared with", () => {
    expect(roleFor("u_chidi", doc)).toBeNull();
    expect(canView("u_chidi", doc)).toBe(false);
    expect(canEdit("u_chidi", doc)).toBe(false);
  });

  it("blocks a signed-out visitor", () => {
    expect(canView(null, doc)).toBe(false);
    expect(canView(undefined, doc)).toBe(false);
  });
});

describe("share requests", () => {
  it("accepts the owner sharing with a new user", () => {
    expect(validateShare("u_ada", doc, "u_chidi")).toBeNull();
  });

  it("rejects a non-owner trying to share", () => {
    expect(validateShare("u_bayo", doc, "u_chidi")).toMatch(/only the owner/i);
  });

  it("rejects unknown users, the owner themselves, and duplicates", () => {
    expect(validateShare("u_ada", doc, null)).toMatch(/no user/i);
    expect(validateShare("u_ada", doc, "u_ada")).toMatch(/already own/i);
    expect(validateShare("u_ada", doc, "u_bayo")).toMatch(/already shared/i);
  });
});
