import { notFound, redirect } from "next/navigation";
import DocEditor from "@/components/DocEditor";
import { AppError, getDocument } from "@/lib/documents";
import { currentUser, listUsers } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DocPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/");
  const { id } = await params;
  try {
    const doc = await getDocument(user.id, id);
    const others = (await listUsers()).filter((u) => u.id !== doc.ownerId);
    return <DocEditor doc={doc} userName={user.name} shareCandidates={others} />;
  } catch (e) {
    if (e instanceof AppError && e.status === 404) notFound();
    throw e;
  }
}
