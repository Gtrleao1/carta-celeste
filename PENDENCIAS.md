# Pendências para o lançamento (Etapa 8) e decisões em aberto

Lista viva do que ficou combinado ou descoberto nas etapas anteriores e **precisa
ser resolvido antes de vender de verdade**. Ao concluir um item, apague-o daqui.

## Pagamento (Mercado Pago)

- [ ] **Credenciais de produção** da aplicação que vai receber os pagamentos:
      `MERCADOPAGO_ACCESS_TOKEN` (produção) na Vercel, escopo Production.
- [ ] **Webhook de produção na MESMA aplicação do token.** O token (o número
      depois de `APP_USR-` é o id da aplicação) e a assinatura secreta do
      webhook precisam ser da mesma aplicação. No ambiente de teste isso não
      fechou: as "Credenciais de teste"
      entregam o token de uma conta vendedora de teste com aplicação própria
      (`1946713615171447`), e os avisos reais são assinados por ela, não pela
      aplicação do painel (`3392623061404159`). Os avisos de teste chegam e são
      recusados com 401 (`assinatura recusada`), e a reconciliação confirma o
      pagamento. Em produção, configurar URL
      `https://<domínio>/api/webhooks/mercadopago`, evento **Pagamentos**, e
      copiar a assinatura secreta para `MERCADOPAGO_WEBHOOK_SECRET`.
- [ ] **Provar o webhook com uma compra real de valor baixo.** Critério: o pedido
      novo vira `paid` com `orders.paid_via = 'webhook'` (e não `reconciliacao`),
      sem o cliente abrir a página de retorno. Testar também o reembolso.
- [ ] **Pix ativo na conta vendedora real.** A conta de teste não oferece Pix
      (só cartão e boleto), e o PRD pede os três meios. Cadastrar a chave Pix da
      conta que recebe os pagamentos e conferir que "Pix" aparece no checkout.
- [ ] Remover do `MERCADOPAGO_WEBHOOK_SECRET` as chaves de teste que sobrarem
      (aceita várias separadas por vírgula).

- [ ] **Pagamento dentro do site (Bricks): validar de ponta a ponta.** Código e
      testes de unidade prontos; falta a **chave pública** do Mercado Pago
      (`NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY`, da mesma aplicação do token) na
      Vercel e no `.env.local`, e compras de teste: cartão aprovado, cartão
      recusado (`cc_rejected_*` aparece em português), boleto, Pix (quando ativo)
      e troca de meio com Pix em aberto. O Brick roda em iframe do Mercado Pago e
      não dá para automatizar; testar no navegador.
- [ ] **Supabase no plano gratuito pausa por inatividade** (aconteceu em
      11/11/2026; reativar leva ~3 min). Em produção, usar o plano Pro. A
      migração 25 já está aplicada. Atenção: no Supabase CLI novo, `db push`
      precisa de `--remote` (`npx.cmd supabase@latest db push --remote --yes`).

## Rastreamento (Meta e Google)

- [ ] **Meta:** ID do Pixel, token da API de Conversões, verificação do domínio
      no Gerenciador de Negócios e prioridade de eventos (Purchase primeiro).
      Testar em "Testar eventos" com `META_TEST_EVENT_CODE`; conferir que o
      Purchase do navegador e o do servidor aparecem **deduplicados**. Remover o
      código de teste em produção.
- [ ] **Google:** ID de medição do GA4 e segredo da API; ID da conta e rótulo da
      conversão de compra no Google Ads (ou importar a conversão `purchase` do
      GA4). Conferir no Tempo real do GA4 e no Tag Assistant.
- [ ] Texto do banner de cookies e da Política de Privacidade revisados pelo
      jurídico (descrevem Meta, Google e Mercado Pago).
- [ ] Decidir se haverá conversão offline do Google Ads por `gclid` (a coluna
      `order_tracking.gclid` já guarda o valor; falta o envio pela API).

## Blog

- [ ] **Testar o painel do blog com a conta admin** (`/admin/blog`): criar um
      rascunho, enviar capa e uma imagem no texto, ver a Prévia, publicar e
      conferir em `/blog`. O editor foi testado à parte e as páginas públicas
      com um post de teste, mas o painel completo (salvar, publicar, enviar
      imagem) exige login de admin e ainda não foi exercitado de ponta a ponta.
- [ ] Escrever os primeiros posts (sem post publicado, `/blog` mostra "Os
      primeiros textos chegam em breve").
- [ ] Depois do domínio final: conferir `/sitemap.xml` e `/robots.txt` e
      cadastrar o site no Google Search Console.

## E-mail e contas

- [ ] **Testar o formulário da home com um e-mail real** (cadastro → e-mail de
      confirmação → cai em "Confira os dados" → pagamento). Só a lógica foi testada
      (unidade e tela); criar conta de verdade envia e-mail pelo Supabase.
- [ ] **Contas criadas pela home e nunca confirmadas** guardam o perfil de
      nascimento (data, hora e cidade) sem dono ativo. Decidir um prazo (por
      exemplo, apagar contas não confirmadas após 7 dias) e mencionar na
      Política de Privacidade.

- [ ] **Resend como SMTP do Supabase** com domínio verificado. O envio padrão do
      Supabase só entrega para endereços da equipe do projeto e tem limite baixo
      por hora; clientes reais não receberiam o e-mail de confirmação.
- [x] **Domínio final `minhacartaceleste.com.br` no ar** (endereço canônico
      `https://www.minhacartaceleste.com.br`; o sem `www` redireciona): DNS e HTTPS
      na Vercel, _Redirect URLs_ e _Site URL_ no Supabase e `NEXT_PUBLIC_SITE_URL` na
      Vercel, com sitemap, `robots` e `/api/saude` conferidos no ar.
- [ ] **Cadastro de teste** com e-mail real (o link deve abrir no domínio novo) e
      **compra de teste de valor baixo** (pedido `paid` com
      `paid_via = 'webhook'`).
- [ ] Depois de tudo funcionando: remover `carta-celeste.vercel.app` das _Redirect
      URLs_ do Supabase e cadastrar o site no Google Search Console, no Meta
      (verificação do domínio) e no GA4.
- [ ] **`RESEND_FROM_EMAIL` com domínio verificado** para os e-mails do pedido
      (pagamento confirmado e mapa pronto). Sem isso, o remetente de testes do
      Resend só entrega ao dono da conta.
- [ ] Conferir o limite de uso da conta Anthropic antes do lançamento.

## Produtos

- [ ] **Reformular e reativar o Mapa Profissional e o Mapa do Amor e Sexo.** Estão inativos desde a migração 24 (o site vende só o Mapa Astral Completo). Há versões revisadas à mão do Profissional como referência; o Amor ainda não foi revisado. Antes de reativar, reescrever as instruções das seções no formato do Completo, marcando os trechos sobre aspectos com `[[se A tipo B]]…[[fim]]` (ver `lib/reports/aspect-guard.ts`).

## Jurídico e conteúdo

- [ ] **Termos de Uso e Política de Privacidade** são texto-base: revisão
      jurídica. Os dados da empresa já estão em `lib/site-config.ts`.
- [ ] **Política de reembolso:** o texto atual cita o arrependimento de 7 dias
      do CDC. Confirmar que é a política desejada.
- [ ] **Depoimentos reais**: a seção da home está oculta. Para exibir, preencher
      `TESTIMONIALS` em `lib/site-config.ts` (com autorização de quem deu).
- [ ] Preços finais e eventual desconto de lançamento; domínio da marca (registro.br
      e INPI); CNPJ para a conta de vendedor e notas fiscais.
- [ ] Sistema de casas padrão: Placidus (atual) ou casas iguais.

## Segurança

- [ ] **Impor o CSP completo:** depois do deploy, olhe o log da Vercel por uma
      semana procurando `[csp]`. Sem violações legítimas (Mercado Pago, Meta,
      Google), mova `reportOnlyCsp` para o cabeçalho imposto em
      `lib/security/headers.ts`. Teste a tela de pagamento antes (cartão, Pix,
      boleto), porque o Payment Brick carrega recursos de vários domínios.
- [ ] **Atendimento no contato:** o e-mail público é
      `contato@minhacartaceleste.com.br` (`SITE.contactEmail`; aparece no rodapé, nos
      Termos, na Política de Privacidade e em `/.well-known/security.txt`). A
      caixa recebe pelo Google Workspace (domínio de alias; teste em 26/11/2026).
      Definir quem responde dentro do prazo da LGPD. O e-mail do administrador
      (`ADMIN_EMAIL`, só para o seed do admin) fica fora do site.
- [ ] **Supabase → Authentication:** conferir que MFA (TOTP) está habilitado e,
      no plano Pro, ligar a proteção contra senhas vazadas.
- [ ] Se o arquivo `Credenciais.txt` já foi enviado a alguém (e-mail, chat,
      nuvem), trocar as credenciais que estavam nele.

- [ ] Rever limites de requisições (checkout, busca de cidades, cadastro,
      recuperação de senha) com tráfego real.

## Operação e escala

- [ ] **Monitor de disponibilidade** apontado para `https://<domínio>/api/saude`
      (alerta por e-mail/WhatsApp se cair).
- [ ] **Limpeza de contas não confirmadas:** `CRON_SECRET` e
      `UNCONFIRMED_ACCOUNT_TTL_DAYS=14` já estão na Vercel e o prazo está na Política
      de Privacidade (seção 5; falta a revisão jurídica). Depois do deploy, conferir
      `[limpeza]` no log do dia seguinte (06:00 UTC).
- [ ] **Supabase Pro** (backups diários, sem pausa) e **Vercel Pro** (uso
      comercial) antes de vender de verdade.
- [ ] **Limites da Anthropic:** conferir o nível da conta para o volume esperado
      (3 chamadas em paralelo por pedido; o job já refaz falhas de limite).
- [ ] **Alerta de pedido pago que nunca começou:** o aviso por e-mail cobre
      falha, falta de saldo e erro do gerador, mas não o pedido cujo job nem foi
      chamado (o painel lista os parados há mais de 10 min).

## Qualidade

- [ ] Teste ponta a ponta com Playwright do fluxo de compra (Etapa 8).
- [ ] Pedidos `pending` abandonados não expiram sozinhos (o filtro do admin
      já os separa); decidir se haverá um job de limpeza.

## Admin (Etapa 7)

- [ ] Reembolso hoje é feito no painel do Mercado Pago; o admin só reprocessa
      relatórios. Decidir se o painel deve disparar reembolsos.
- [ ] PDF do mapa: depois de publicar, baixar um mapa real no celular e no
      computador pelo botão **Salvar PDF** e folhear (o arquivo é montado pelo
      site, em `/api/mapas/[id]/pdf`).
