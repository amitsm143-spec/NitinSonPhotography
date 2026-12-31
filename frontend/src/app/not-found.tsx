import Link from "next/link";

export default function NotFound() {
  return (
    <section className="shell flex min-h-[60vh] flex-col justify-center py-24">
      <p className="eyebrow">404</p>
      <h1 className="display-lg mt-4 max-w-2xl text-ink">
        This frame is not in the archive.
      </h1>
      <p className="measure mt-5 text-sm leading-relaxed text-muted">
        The page you are looking for may have moved, or the photograph may still be
        being catalogued. Return to the galleries to keep looking.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/galleries"
          className="bg-ink px-6 py-3.5 text-[0.68rem] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-bronze"
        >
          Browse galleries
        </Link>
        <Link
          href="/"
          className="border border-ink/20 px-6 py-3.5 text-[0.68rem] uppercase tracking-[0.2em] text-ink"
        >
          Return home
        </Link>
      </div>
    </section>
  );
}
