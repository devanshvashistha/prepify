import Link from "next/link";

export function Pager({ page, more, params = {} }: {
  page: number; more: boolean; params?: Record<string, string | undefined>;
}) {
  if (!more && page === 1) return null;
  function url(n: number) {
    const query = new URLSearchParams({ page: String(n) });
    for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
    return "?" + query;
  }
  return (
    <nav aria-label="Results" className="flex items-center justify-center gap-5 text-sm">
      {page > 1 && <Link className="font-semibold text-primary" href={url(page - 1)}>Previous</Link>}
      Page {page}
      {more && <Link className="font-semibold text-primary" href={url(page + 1)}>Next</Link>}
    </nav>
  );
}
