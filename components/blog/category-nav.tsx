import Link from "next/link";

import {
  BLOG_CATEGORIES,
  categoryPath,
  type CategorySlug,
} from "@/lib/blog/categories";

/** Botões de categoria. Só aparecem categorias que têm algum texto. */
export function CategoryNav({
  posts,
  current,
}: {
  posts: { category: string | null }[];
  current?: CategorySlug;
}) {
  const used = new Set(posts.map((p) => p.category));
  const items = [
    { href: "/blog", label: "Todos", active: !current },
    ...BLOG_CATEGORIES.filter(
      (c) => used.has(c.slug) || c.slug === current,
    ).map((c) => ({
      href: categoryPath(c.slug),
      label: c.name,
      active: c.slug === current,
    })),
  ];

  return (
    <nav aria-label="Categorias do blog" className="mt-8">
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium focus-visible:outline-2 ${
                item.active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border bg-card hover:border-primary"
              }`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
