import Image from "next/image";
import Link from "next/link";

import { findCategory } from "@/lib/blog/categories";
import type { PostSummary } from "@/lib/blog/queries";

const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "America/Sao_Paulo",
});

/** Grade de textos do blog (lista geral e páginas de categoria). */
export function PostList({ posts }: { posts: PostSummary[] }) {
  return (
    <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post, i) => {
        const category = findCategory(post.category);
        return (
          <li key={post.id}>
            <article className="bg-card border-border group grid h-full overflow-hidden rounded-xl border">
              <Link
                href={`/blog/${post.slug}`}
                className="grid content-start focus-visible:outline-2"
              >
                <div className="bg-muted relative aspect-[16/9] w-full overflow-hidden">
                  {post.cover_url && (
                    <Image
                      src={post.cover_url}
                      alt={post.cover_alt}
                      fill
                      sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
                      priority={i < 3}
                      className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                    />
                  )}
                </div>
                <div className="grid gap-2 p-5">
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
                  <h2 className="text-2xl leading-snug font-semibold">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="text-muted-foreground leading-relaxed">
                      {post.excerpt}
                    </p>
                  )}
                  <span className="text-primary mt-1 text-sm font-medium">
                    Ler o texto →
                  </span>
                </div>
              </Link>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
