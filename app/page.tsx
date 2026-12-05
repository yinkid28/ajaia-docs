import SignIn from "@/components/SignIn";
import TopBar from "@/components/TopBar";
import HomeActions from "@/components/HomeActions";
import DocList from "@/components/DocList";
import { currentUser, listUsers } from "@/lib/session";
import { listDocuments } from "@/lib/documents";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await currentUser();
  if (!user) return <SignIn users={await listUsers()} />;

  const { owned, shared } = await listDocuments(user.id);
  return (
    <>
      <TopBar name={user.name} />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold tracking-tight">Hi {user.name.split(" ")[0]}</h1>
        <div className="mt-4">
          <HomeActions />
        </div>

        <section className="mt-10" aria-labelledby="mine">
          <h2 id="mine" className="mb-3 text-lg font-semibold">My documents <span className="text-neutral-500">({owned.length})</span></h2>
          <DocList docs={owned} empty="You haven't created any documents yet. Start one above or import a file." />
        </section>

        <section className="mt-10" aria-labelledby="shared">
          <h2 id="shared" className="mb-3 text-lg font-semibold">Shared with me <span className="text-neutral-500">({shared.length})</span></h2>
          <DocList docs={shared} shared empty="Nothing has been shared with you yet." />
        </section>
      </main>
    </>
  );
}
