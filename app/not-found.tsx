import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <h1 className="text-2xl font-bold">Document not available</h1>
      <p className="mt-2 text-neutral-600">It doesn't exist, or it hasn't been shared with the account you're signed in as.</p>
      <Link href="/" className="mt-6 font-semibold text-accent underline">Back to your documents</Link>
    </main>
  );
}
