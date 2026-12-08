import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoryNav } from "@/components/blog/category-nav";
import { PostList } from "@/components/blog/post-list";
import {
  BLOG_CATEGORIES,
  CATEGORY_MIN_POSTS,
  categoryPath,
  findCategory,
} from "@/lib/blog/categories";
import { getPublishedPosts } from "@/lib/blog/queries";

// Como o /blog: estática, regenerada a cada 5 minutos.
export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/categoria/[category]">): Promise<Metadata> {
  const category = findCategory((await params).category);
  if (!category) return { title: "Categoria não encontrada" };
  const posts = await getPublishedPosts();
  const count = posts.filter((p) => p.category === category.slug).length;
  return {
    title: `${category.name} · Blog`,
    description: category.intro,
    alternates: { canonical: categoryPath(category.slug) },
    ...(count < CATEGORY_MIN_POSTS && {
      robots: { index: false, follow: true },
    }),
  };
}

export default async function CategoryPage({
  params,
}: PageProps<"/blog/categoria/[category]">) {
  const category = findCategory((await params).category);
  if (!category) notFound();
  const posts = await getPublishedPosts();
  const mine = posts.filter((p) => p.category === category.slug);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
      <header className="grid max-w-2xl gap-3">
        <p className="text-primary text-sm font-medium tracking-widest uppercase">
          Blog
        </p>
        <h1 className="text-5xl font-semibold text-balance">{category.name}</h1>
        <p className="text-muted-foreground text-lg leading-relaxed">
          {category.intro}
        </p>
      </header>

      <CategoryNav posts={posts} current={category.slug} />

      {mine.length === 0 ? (
        <p className="text-muted-foreground mt-10 text-lg">
          Os primeiros textos desta categoria chegam em breve.
        </p>
      ) : (
        <PostList posts={mine} />
      )}
    </div>
  );
}
