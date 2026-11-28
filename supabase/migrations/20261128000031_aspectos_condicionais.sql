-- A IA já escreveu aspectos que o mapa não tinha porque as instruções diziam
-- "se houver" e deixavam a decisão com ela. Agora cada trecho sobre um aspecto
-- vem marcado ([[se A tipo B]] ... [[fim]]) e o CÓDIGO só o envia quando o
-- aspecto existe (lib/reports/aspect-guard.ts). Também saem os exemplos que
-- citavam planetas (viravam sugestão para a IA) e as frases "se não houver".
-- Publicar o código ANTES de aplicar esta migração.

update public.products
set report_sections = (
  select jsonb_agg(
    case s->>'key'
      when 'sol' then jsonb_set(s, '{instructions}', to_jsonb(replace(
        s->>'instructions',
        'Quando o Sol formar trígono ou sextil com Plutão, destaque a capacidade de se reerguer de crises mais forte do que antes e de se reinventar.',
        '[[se Sol trígono|sextil Plutão]]No aspecto do Sol com Plutão, destaque a capacidade de se reerguer de crises mais forte do que antes e de se reinventar.[[fim]]'
      )))
      when 'lua' then jsonb_set(s, '{instructions}', to_jsonb(replace(replace(replace(
        s->>'instructions',
        '(por exemplo, como o estado emocional pode ampliar ou reduzir as oportunidades de Júpiter, ou esquentar ou acalmar a comunicação de Mercúrio)',
        '(por exemplo, como o estado emocional pode abrir ou fechar oportunidades, ou esquentar ou acalmar uma conversa)'),
        'Somente se os dados trouxerem uma quadratura entre a Lua e Vênus, abra um bloco próprio para ela e explique em palavras simples:',
        '[[se Lua quadratura Vênus]]Abra um bloco próprio para a quadratura entre a Lua e Vênus e explique em palavras simples:'),
        'Dê um exemplo do dia a dia e a orientação de nomear o que sente e pedir o que precisa. Não interprete o Sol nem o Ascendente nesta seção. Se a Lua NÃO tiver aspecto com Vênus nos dados, não escreva bloco, título nem frase sobre a Lua e Vênus, e não sugira tensão entre os dois: a relação entre eles pertence à seção de Vênus e só existe quando o aspecto existe.',
        'Dê um exemplo do dia a dia e a orientação de nomear o que sente e pedir o que precisa.[[fim]] Não interprete o Sol nem o Ascendente nesta seção.'
      )))
      when 'mente-comunicacao' then jsonb_set(s, '{instructions}', to_jsonb(replace(replace(
        s->>'instructions',
        'Se Mercúrio formar trígono ou sextil com a Lua, destaque a influência positiva sobre a comunicação (por exemplo, colocar sentimentos em palavras e ouvir com empatia) e como cultivá-la.',
        '[[se Mercúrio trígono|sextil Lua]]No aspecto de Mercúrio com a Lua, destaque a influência positiva sobre a comunicação (por exemplo, colocar sentimentos em palavras e ouvir com empatia) e como cultivá-la.[[fim]]'),
        'Se Mercúrio formar quadratura com Marte, mostre o lado positivo (coragem de falar, agilidade) e como coordenar o lado difícil, do ponto de vista de Mercúrio (como o pensamento e a fala esquentam a ação); os conflitos e a explosão são tratados na seção de Ação e desejo, então aqui basta uma frase de remissão.',
        '[[se Mercúrio quadratura Marte]]Na quadratura de Mercúrio com Marte, mostre o lado positivo (coragem de falar, agilidade) e como coordenar o lado difícil, do ponto de vista de Mercúrio (como o pensamento e a fala esquentam a ação); os conflitos e a explosão são tratados na seção de Ação e desejo, então aqui basta uma frase de remissão.[[fim]]'
      )))
      when 'amor-valores' then jsonb_set(s, '{instructions}', to_jsonb(replace(replace(replace(
        s->>'instructions',
        'Se (e somente se) Vênus formar quadratura com a Lua nos dados do mapa, apresente-a num bloco próprio e explique em palavras simples',
        '[[se Vênus quadratura Lua]]Apresente a quadratura de Vênus com a Lua num bloco próprio e explique em palavras simples'),
        'mostre o lado positivo e como lidar com o difícil, com exemplo e orientação.',
        'mostre o lado positivo e como lidar com o difícil, com exemplo e orientação.[[fim]]'),
        ' Se não houver quadratura entre Vênus e a Lua, não fale dela: nem título, nem uma frase sobre a ausência.',
        ''
      )))
      when 'acao-desejo' then jsonb_set(s, '{instructions}', to_jsonb(replace(replace(
        s->>'instructions',
        'Se Marte formar quadratura com Mercúrio, explique,',
        '[[se Marte quadratura Mercúrio]]Na quadratura de Marte com Mercúrio, explique,'),
        '(pausa, nomear o limite cedo, escolher o momento).',
        '(pausa, nomear o limite cedo, escolher o momento).[[fim]]'
      )))
      when 'crescimento-desafios' then jsonb_set(s, '{instructions}', to_jsonb(replace(replace(replace(
        s->>'instructions',
        'nos dois sentidos; se Júpiter formar aspecto com a Lua, explique',
        'nos dois sentidos. [[se Júpiter aspecto Lua]]No aspecto de Júpiter com a Lua, explique'),
        'com sinais concretos de cada caso.',
        'com sinais concretos de cada caso.[[fim]]'),
        ' (por exemplo, Netuno na casa 2)',
        ''
      )))
      when 'aspectos' then jsonb_set(s, '{instructions}', to_jsonb(replace(
        s->>'instructions',
        '(por exemplo, Sol e Saturno: ser você e sustentar quem você é)',
        '(por exemplo, Ser você e sustentar quem você é)'
      )))
      else s
    end
    order by ord
  )
  from jsonb_array_elements(public.products.report_sections) with ordinality as t(s, ord)
)
where slug = 'mapa-astral-completo';

-- Falha a migração se algum trecho não tiver sido marcado.
do $$
declare
  marked integer;
begin
  select count(*) into marked
  from public.products p,
    jsonb_array_elements(p.report_sections) s,
    regexp_matches(s->>'instructions', '\[\[se ', 'g')
  where p.slug = 'mapa-astral-completo';
  if marked <> 7 then
    raise exception 'esperados 7 trechos condicionais, encontrados %', marked;
  end if;
end $$;
