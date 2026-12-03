# Pendências e decisões em aberto

Lista viva do que falta. Ao concluir um item, apague-o daqui.

**Situação em 03/12/2026:** o site está pronto para vender. Estão resolvidos
Supabase Pro e Vercel Pro, pagamento real por cartão e Pix (com confirmação pelo
webhook), entrega do mapa, e-mails pelo domínio próprio (recuperação de senha
testada), Pixel e API de Conversões da Meta, GA4 (navegador e servidor), domínio
verificado na Meta, aviso por e-mail de mapa que não saiu, limpeza diária de
contas não confirmadas e monitor de disponibilidade (UptimeRobot).

## Antes e durante as primeiras campanhas

- [ ] **Saldo da Anthropic:** o dono recarrega aos poucos. Cada Mapa Completo
      custa cerca de US$ 0,50; conferir o saldo antes de cada campanha. Conferir
      também o nível de limite da conta para o volume esperado (3 chamadas em
      paralelo por pedido; o job já refaz falhas de limite).
- [ ] **Nota fiscal:** combinar com o contador como emitir pela GT Marketing.
- [ ] **Primeira venda com cookies aceitos:** conferir no painel o quadro
      **Conversão** (Meta e GA4) e, na Meta, se a compra do navegador e a do
      servidor aparecem deduplicadas. As compras de teste de 24 e 28/11 são
      anteriores ao rastreamento.
- [ ] **Intermediário da Meta (OpenBridge):** a configuração do pixel
      `1182451747818162` manda eventos também para um endereço `*.ecs.us-west-2.on.aws`
      (com reserva em `*.run.app`). Não é do código do site e repete o que a API de
      Conversões já faz. No Gerenciador de Eventos (Configurações, API de
      Conversões/Gateway), desligar se não foi intencional; se ficar, liberar os
      endereços em `lib/security/headers.ts`.
- [ ] **GA4:** conferir que ficaram salvos a medição otimizada sem "eventos do
      histórico do navegador" e a retenção de 14 meses; quando aparecer, marcar
      `sign_up` como evento principal.
- [ ] **UTMs** nos anúncios (parâmetros de URL na Meta).
- [ ] **Quem responde** `contato@minhacartaceleste.com.br`, dentro do prazo da LGPD.
- [ ] **Nome na fatura e nome da loja** no Mercado Pago, para o cliente
      reconhecer a cobrança.
- [ ] **UptimeRobot:** conferir se o plano gratuito permite uso comercial.

## Pagamento (Mercado Pago)

- [ ] Testar na tela de pagamento: cartão recusado (mensagem em português),
      boleto e troca de meio com Pix em aberto. Testar também um reembolso.
- [ ] Remover do `MERCADOPAGO_WEBHOOK_SECRET` as chaves de teste que sobrarem
      (aceita várias separadas por vírgula).
- [ ] Reembolso hoje é feito no painel do Mercado Pago; decidir se o painel do
      site deve disparar reembolsos.
- Atenção: no Supabase CLI novo, `db push` precisa de `--remote`
  (`npx.cmd supabase@latest db push --remote --yes`).

## Segurança

- [ ] **Supabase → Authentication:** ligar a proteção contra senhas vazadas (o
      verificador de segurança do Supabase ainda a mostra desligada) e conferir
      que o MFA (TOTP) está habilitado.
- [ ] Opcional: tirar a permissão de execução pública das funções
      `handle_new_user` e `is_admin` em uma migração nova, depois de conferir que
      nada depende dela (aviso do verificador do Supabase).
- [ ] **Impor o CSP completo:** depois de uma semana sem violações legítimas no
      log da Vercel (`[csp]`), mover `reportOnlyCsp` para o cabeçalho imposto em
      `lib/security/headers.ts`. Antes, resolver o item do OpenBridge e testar a
      tela de pagamento (cartão, Pix, boleto).
- [ ] Se o arquivo `Credenciais.txt` já foi enviado a alguém (e-mail, chat,
      nuvem), trocar as credenciais que estavam nele.
- [ ] Rever limites de requisições (checkout, busca de cidades, cadastro,
      recuperação de senha) com tráfego real.

## Crescimento (decisões do dono)

- [ ] **Blog:** nenhum artigo publicado (`/blog` mostra "Os primeiros textos
      chegam em breve"). Testar o painel completo com a conta admin (rascunho,
      capa, imagem no texto, prévia, publicar) e escrever os primeiros.
- [ ] **Google Search Console:** cadastrar o site e o sitemap (já há um registro
      de verificação do Google no DNS; conferir se é do Search Console).
- [ ] **Google Ads:** conversão de compra no ar desde 03/12/2026. Conferir a
      marcação automática ligada, deixar a compra importada do GA4 (se houver)
      como secundária e confirmar o primeiro registro na primeira venda vinda de
      anúncio. Pix ou boleto pagos depois de fechar a página não contam na tag.
      Decidir se haverá conversão offline por `gclid`.
- [ ] **Microsoft Clarity:** adiado em 03/12/2026. Grava a tela, então exige
      programação com mascaramento; só carregar a chave não funciona.
- [ ] **Depoimentos reais:** a seção da home está oculta. Para exibir, preencher
      `TESTIMONIALS` em `lib/site-config.ts` (com autorização de quem deu).
- [ ] **Marca:** registro no INPI.
- [ ] Preço e eventual desconto de lançamento.
- [ ] Sistema de casas padrão: Placidus (atual) ou casas iguais.

## Jurídico

Em 03/12/2026 o dono decidiu **seguir com os Termos de Uso e a Política de
Privacidade atuais**, sem revisão jurídica por enquanto. Pontos que uma revisão
futura deveria olhar: reembolso (o texto cita o arrependimento de 7 dias do CDC),
compra por ou para menores, prazo de contas não confirmadas e o aviso de cookies
(cita Meta e Google).

## Produtos

- [ ] **Reformular e reativar o Mapa Profissional e o Mapa do Amor e Sexo.**
      Estão inativos desde a migração 24 (o site vende só o Mapa Astral
      Completo). Há versões revisadas à mão do Profissional como referência; o
      Amor ainda não foi revisado. Antes de reativar, reescrever as instruções das
      seções no formato do Completo, marcando os trechos sobre aspectos com
      `[[se A tipo B]]…[[fim]]` (ver `lib/reports/aspect-guard.ts`).

## Operação e qualidade

- [ ] **Pedido pago que nunca começou:** o aviso por e-mail cobre falha, falta de
      saldo e erro do gerador, mas não o pedido cujo job nem foi chamado (o painel
      lista os parados há mais de 10 min).
- [ ] Teste ponta a ponta com Playwright do fluxo de compra (Etapa 8).
- [ ] Pedidos `pending` abandonados não expiram sozinhos (o filtro do admin já os
      separa); decidir se haverá um job de limpeza. Apagar os pedidos de teste.
