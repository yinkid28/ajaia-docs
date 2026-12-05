import Link from "next/link";
import type { DocSummary } from "@/lib/documents";

function when(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function DocList({ docs, empty, shared }: { docs: DocSummary[]; empty: string; shared?: boolean }) {
  if (docs.length === 0) return <p className="rounded-xl border border-dashed border-line px-4 py-6 text-neutral-500">{empty}</p>;
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
      {docs.map((d) => (
        <li key={d.id}>
          <Link href={`/doc/${d.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-accent-soft/50">
            <span className="min-w-0 flex-1 truncate font-medium">{d.title}</span>
            {shared && (
              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
                Shared by {d.ownerName}
              </span>
            )}
            <span className="shrink-0 text-sm text-neutral-500">{when(d.updatedAt)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
