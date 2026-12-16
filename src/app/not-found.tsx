import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-site py-28 text-center">
      <p className="eyebrow !text-primary">404</p>
      <h1 className="heading-1 mt-3">Page not found</h1>
      <p className="mx-auto mt-3 max-w-md">That page does not exist or may have moved.</p>
      <div className="mt-7 flex justify-center gap-3">
        <Link href="/software" className="btn btn-primary">Browse software</Link>
        <Link href="/compare/all" className="btn btn-secondary">See comparisons</Link>
      </div>
    </section>
  );
}
