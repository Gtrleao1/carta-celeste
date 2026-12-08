import type { MetadataRoute } from "next";

import { categoryPath, indexableCategories } from "@/lib/blog/categories";
import { getPublishedPosts } from "@/lib/blog/queries";
import { getActiveProducts } from "@/lib/products";
import { SITE_URL } from "@/lib/site-origin";

// Montado a cada pedido: com cache por tempo, o arquivo publicado ficou preso
// na versão do deploy e artigos novos não entravam (2026-12-07). Só robôs o
// leem, então são duas consultas leves de vez em quando.
export const dynamic = "force-dynamic";

const base = () => SITE_URL;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([
    getActiveProducts(),
    getPublishedPosts(),
  ]);
  const url = base();

  return [
    { url: `${url}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${url}/blog`, changeFrequency: "weekly", priority: 0.7 },
    ...posts.map((p) => ({
      url: `${url}/blog/${p.slug}`,
      lastModified: p.published_at,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...indexableCategories(posts).map((c) => ({
      url: `${url}${categoryPath(c.slug)}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...products.map((p) => ({
      url: `${url}/mapa/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    { url: `${url}/termos`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${url}/privacidade`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
