import Image from "next/image";
import Link from "next/link";

import { findCategory } from "@/lib/blog/categories";
import type { PostSummary } from "@/lib/blog/queries";
import { buttonVariants } from "@/components/ui/button";

const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "America/Sao_Paulo",
});

/**
 * Os últimos textos publicados do blog, no fim da home. As capas são as de cada
 * texto (nada fixo aqui) e carregam sob demanda. Sem textos, a seção some.
 */
export function HomeBlog({ posts }: { posts: PostSummary[] }) {
  if (posts.length === 0) return null;
  return (
    <section
      aria-labelledby="titulo-blog"
      className="mx-auto w-full max-w-6xl px-4 py-14"
    >
      <p className="text-primary text-sm font-medium tracking-widest uppercase">
        Blog
      </p>
      <h2 id="titulo-blog" className="mt-2 text-4xl font-semibold text-balance">
        Astrologia para o dia a dia
      </h2>
      <p className="text-muted-foreground mt-2 max-w-prose text-lg">
        Textos sobre mapa astral, signos e autoconhecimento, em linguagem
        simples.
      </p>
      <ul className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const category = findCategory(post.category);
          return (
            <li key={post.id}>
              <Link
                href={`/blog/${post.slug}`}
                className="group grid content-start gap-3"
              >
                <div className="bg-muted border-primary/35 relative aspect-[16/9] w-full overflow-hidden rounded-md border">
                  {post.cover_url && (
                    <Image
                      src={post.cover_url}
                      alt={post.cover_alt}
                      fill
                      loading="lazy"
                      sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none"
                    />
                  )}
                </div>
                <p className="text-muted-foreground text-sm">
                  {category && (
                    <>
                      <span className="text-primary font-medium">
                        {category.name}
                      </span>{" "}
                      ·{" "}
                    </>
                  )}
                  <time dateTime={post.published_at}>
                    {date.format(new Date(post.published_at))}
                  </time>
                </p>
                <h3 className="text-2xl leading-snug font-semibold">
                  {post.title}
                </h3>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-8">
        <Link
          href="/blog"
          className={
            buttonVariants({ size: "lg", variant: "outline" }) +
            " h-12 px-6 text-base"
          }
        >
          Ver todos os textos
        </Link>
      </div>
    </section>
  );
}
