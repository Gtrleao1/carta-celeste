-- Categorias do blog: cada post tem no máximo uma (obrigatória para publicar,
-- conferido no servidor). A lista é a mesma de `lib/blog/categories.ts`.

alter table public.posts
  add column category text
  check (category in ('comece-aqui', 'faca-seu-mapa', 'planetas', 'casas-e-angulos', 'aspectos'));

-- Classifica os posts já publicados sem mexer na data de atualização deles
-- (ela vai nos dados estruturados que o Google lê).
alter table public.posts disable trigger posts_set_updated_at;

update public.posts set category = 'comece-aqui'
  where slug in ('o-que-e-mapa-astral', 'como-ler-mapa-astral', 'sol-lua-e-ascendente');

update public.posts set category = 'faca-seu-mapa'
  where slug in ('como-fazer-mapa-astral', 'onde-fazer-mapa-astral', 'hora-de-nascimento-mapa-astral');

update public.posts set category = 'planetas'
  where slug in ('lua-no-mapa-astral', 'venus-no-mapa-astral', 'planeta-retrogrado-no-mapa-astral');

update public.posts set category = 'casas-e-angulos'
  where slug in ('casas-astrologicas', 'descendente-no-mapa-astral');

update public.posts set category = 'aspectos'
  where slug in ('aspectos-no-mapa-astral', 'quadratura-no-mapa-astral');

alter table public.posts enable trigger posts_set_updated_at;
