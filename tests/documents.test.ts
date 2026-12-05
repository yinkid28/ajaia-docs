import { describe, expect, it } from "vitest";
import {
  createDocument,
  deleteDocument,
  getDocument,
  listDocuments,
  shareDocument,
  unshareDocument,
  updateDocument,
} from "@/lib/documents";

/*
  End-to-end check of the sharing flow against a real (in-memory) Postgres,
  using the same functions the API routes call.
*/
describe("documents and sharing (database)", () => {
  it("keeps access correct from create through share and unshare", async () => {
    const id = await createDocument("u_ada", "Launch plan", "<p><strong>Draft</strong></p>");

    // Owner sees it as owned, formatting intact.
    const mine = await getDocument("u_ada", id);
    expect(mine.role).toBe("owner");
    expect(mine.content).toBe("<p><strong>Draft</strong></p>");

    // Nobody else can open it yet.
    await expect(getDocument("u_bayo", id)).rejects.toMatchObject({ status: 404 });

    // Share with Bayo by email.
    await shareDocument("u_ada", id, "BAYO@example.com");
    const shared = await getDocument("u_bayo", id);
    expect(shared.role).toBe("editor");
    expect((await listDocuments("u_bayo")).shared.map((d) => d.id)).toContain(id);
    expect((await listDocuments("u_bayo")).owned.map((d) => d.id)).not.toContain(id);

    // Bayo can edit, but can't share it on or delete it.
    await updateDocument("u_bayo", id, { content: "<p>Edited by Bayo</p>" });
    expect((await getDocument("u_ada", id)).content).toBe("<p>Edited by Bayo</p>");
    await expect(shareDocument("u_bayo", id, "chidi@example.com")).rejects.toMatchObject({ status: 403 });
    await expect(deleteDocument("u_bayo", id)).rejects.toMatchObject({ status: 403 });

    // Chidi still has no access, even to edit by id.
    await expect(updateDocument("u_chidi", id, { title: "Hacked" })).rejects.toMatchObject({ status: 404 });

    // Unsharing removes Bayo's access again.
    await unshareDocument("u_ada", id, "u_bayo");
    await expect(getDocument("u_bayo", id)).rejects.toMatchObject({ status: 404 });
  });

  it("rejects sharing with an unknown email or the same person twice", async () => {
    const id = await createDocument("u_chidi", "Notes");
    await expect(shareDocument("u_chidi", id, "nobody@example.com")).rejects.toMatchObject({ status: 400 });
    await shareDocument("u_chidi", id, "ada@example.com");
    await expect(shareDocument("u_chidi", id, "ada@example.com")).rejects.toMatchObject({ status: 400 });
  });
});
