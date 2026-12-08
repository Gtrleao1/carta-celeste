import type { Metadata } from "next";

import { CategoryNav } from "@/components/blog/category-nav";
import { PostList } from "@/components/blog/post-list";
import { getPublishedPosts } from "@/lib/blog/queries";
import { SITE } from "@/lib/site-config";

// Página estática, regenerada a cada 5 minutos; posts novos entram sem deploy.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Blog",
  description: `Textos sobre astrologia, mapa astral e autoconhecimento, escritos pela equipe da ${SITE.name}.`,
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
      <header className="grid max-w-2xl gap-3">
        <p className="text-primary text-sm font-medium tracking-widest uppercase">
          Blog
        </p>
        <h1 className="text-5xl font-semibold text-balance">
          Astrologia para o dia a dia
        </h1>
        <p className="text-muted-foreground text-lg leading-relaxed">
          Textos sobre mapa astral, signos e autoconhecimento, em linguagem
          simples.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="text-muted-foreground mt-12 text-lg">
          Os primeiros textos chegam em breve.
        </p>
      ) : (
        <>
          <CategoryNav posts={posts} />
          <PostList posts={posts} />
        </>
      )}
    </div>
  );
}
