/**
 * Categorias do blog (decisão do dono, 2026-12-07). Cada post tem uma só.
 * Sem dependências: o formulário do admin também usa esta lista no navegador.
 * Categoria nova exige migração (o banco só aceita os endereços abaixo).
 */
export const BLOG_CATEGORIES = [
  {
    slug: "comece-aqui",
    name: "Comece aqui",
    intro:
      "O básico para entender o seu mapa. Veja o que ele é, como começar a leitura e o que dizem o Sol, a Lua e o Ascendente.",
  },
  {
    slug: "faca-seu-mapa",
    name: "Faça seu mapa",
    intro:
      "Antes de fazer o mapa, vale saber o que informar e o que comparar. Estes textos explicam o passo a passo e o papel da hora de nascimento.",
  },
  {
    slug: "signos",
    name: "Signos",
    intro:
      "Cada signo tem um jeito próprio de agir e sentir. No seu mapa, ele não fala só do Sol: aparece também na Lua, nos planetas e nas casas.",
  },
  {
    slug: "ascendentes",
    name: "Ascendentes",
    intro:
      "O Ascendente é o signo que surgia no horizonte quando você nasceu. Ele depende da hora e do lugar, e fala do seu jeito de começar as coisas.",
  },
  {
    slug: "planetas",
    name: "Planetas",
    intro:
      "Cada planeta fala de um lado da vida, como sentir, amar ou pensar. Aqui você entende o papel deles no mapa, inclusive quando estão retrógrados.",
  },
  {
    slug: "casas-e-angulos",
    name: "Casas e ângulos",
    intro:
      "As casas mostram as áreas da vida. Os ângulos, como o Ascendente e o Descendente, marcam pontos de destaque no mapa.",
  },
  {
    slug: "aspectos",
    name: "Aspectos",
    intro:
      "Aspectos são as conversas entre os planetas. Algumas fluem com facilidade, outras pedem ajuste, e todas podem ser trabalhadas.",
  },
] as const;

export type CategorySlug = (typeof BLOG_CATEGORIES)[number]["slug"];

export const CATEGORY_SLUGS = BLOG_CATEGORIES.map((c) => c.slug) as [
  CategorySlug,
  ...CategorySlug[],
];

/**
 * Com menos textos que isto, a página da categoria existe para o leitor, mas
 * fica fora do Google e do sitemap. Decisão do dono (2026-12-08): todo
 * conteúdo do blog pode ser indexado; só a categoria ainda vazia fica de fora.
 */
export const CATEGORY_MIN_POSTS = 1;

export function findCategory(slug: string | null | undefined) {
  return BLOG_CATEGORIES.find((c) => c.slug === slug) ?? null;
}

export const categoryPath = (slug: CategorySlug) => `/blog/categoria/${slug}`;

/** Categorias que o Google pode listar. */
export function indexableCategories(posts: { category: string | null }[]) {
  return BLOG_CATEGORIES.filter(
    (c) =>
      posts.filter((p) => p.category === c.slug).length >= CATEGORY_MIN_POSTS,
  );
}

/** "Leia também": outros textos da mesma categoria, na ordem recebida. */
export function relatedPosts<
  T extends { slug: string; category: string | null },
>(
  posts: T[],
  current: { slug: string; category: string | null },
  max = 3,
): T[] {
  if (!current.category) return [];
  return posts
    .filter((p) => p.category === current.category && p.slug !== current.slug)
    .slice(0, max);
}
