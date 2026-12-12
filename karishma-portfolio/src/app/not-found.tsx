import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[100svh] flex-col items-start justify-end px-5 pb-16 md:px-10">
      <p className="label text-accent">Error 404</p>
      <h1 className="display mt-4 text-[clamp(4rem,14vw,14rem)]">
        Out of <em className="text-accent">frame</em>.
      </h1>
      <p className="mt-6 max-w-md text-ivory-dim">This page doesn&apos;t exist — the homography couldn&apos;t map it.</p>
      <Link href="/" className="label mt-10 rounded-full border border-ivory/25 px-5 py-3 transition-colors hover:border-accent hover:text-accent">
        ← Back to the portfolio
      </Link>
    </main>
  );
}
