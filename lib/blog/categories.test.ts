import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  BLOG_CATEGORIES,
  findCategory,
  indexableCategories,
  relatedPosts,
} from "./categories";

const post = (slug: string, category: string | null) => ({ slug, category });

describe("categorias do blog", () => {
  it("o banco aceita exatamente as categorias do código", () => {
    const sql = readFileSync(
      // A migração mais recente que define a lista.
      "supabase/migrations/20261208000033_categorias_signos_e_ascendentes.sql",
      "utf8",
    );
    const check = /check \(category in \(([^)]+)\)\)/.exec(sql)?.[1] ?? "";
    expect([...check.matchAll(/'([^']+)'/g)].map((m) => m[1])).toEqual(
      BLOG_CATEGORIES.map((c) => c.slug),
    );
  });

  it("só vai para o Google a categoria com pelo menos 3 textos", () => {
    const posts = [
      post("a", "planetas"),
      post("b", "planetas"),
      post("c", "planetas"),
      post("d", "aspectos"),
      post("e", "aspectos"),
      post("f", null),
    ];
    expect(indexableCategories(posts).map((c) => c.slug)).toEqual(["planetas"]);
  });

  it("sugere até 3 textos da mesma categoria, sem repetir o atual", () => {
    const posts = ["a", "b", "c", "d", "e"].map((s) => post(s, "planetas"));
    posts.push(post("x", "aspectos"));
    expect(relatedPosts(posts, posts[1]).map((p) => p.slug)).toEqual([
      "a",
      "c",
      "d",
    ]);
    expect(relatedPosts(posts, post("sem", null))).toEqual([]);
  });

  it("endereço desconhecido não é categoria", () => {
    expect(findCategory("luas")).toBeNull();
    expect(findCategory("planetas")?.name).toBe("Planetas");
  });
});
