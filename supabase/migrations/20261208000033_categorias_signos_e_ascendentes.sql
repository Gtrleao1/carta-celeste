-- Duas categorias novas do blog: Signos e Ascendentes. A lista é a mesma de
-- `lib/blog/categories.ts`.

alter table public.posts drop constraint posts_category_check;

alter table public.posts
  add constraint posts_category_check
  check (category in ('comece-aqui', 'faca-seu-mapa', 'signos', 'ascendentes', 'planetas', 'casas-e-angulos', 'aspectos'));
