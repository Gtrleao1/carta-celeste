# Kit do Cliente — Minha Carta Celeste

Versão 1, de 03/12/2026. Contexto único para o squad de marketing. Em caso de
conflito, valem `PRD.md` e `CLAUDE.md` e, sobre o que está no ar, o código do site.

**Como ler as marcações:** o que está sem marca vem do site, do código, do banco ou
de resposta do dono. **[Premissa]** é hipótese a testar. **[Pendente]** não tem
resposta ainda: não invente, pergunte.

---

## 1. Identidade

| Item          | Dado                                                                           |
| ------------- | ------------------------------------------------------------------------------ |
| Marca         | **Minha Carta Celeste**                                                        |
| O que entrega | "A sua Carta Celeste" (o mapa que a pessoa recebe)                             |
| Empresa       | GT Marketing Digital e Gestão de Mídia Ltda                                    |
| CNPJ          | 31.003.935/0001-55                                                             |
| Endereço      | Rua Comendador Torlogo Dauntre, 74, sala 1207, Cambuí, Campinas/SP, 13025-270  |
| Segmento      | Astrologia para autoconhecimento, produto digital, venda online                |
| Site          | https://www.minhacartaceleste.com.br                                           |
| Contato       | contato@minhacartaceleste.com.br                                               |
| Redes         | Instagram [@minhacarta.celeste](https://www.instagram.com/minhacarta.celeste/) |
| Quem aprova   | O dono (Guilherme): artigos, anúncios, posts e orçamento                       |

## 2. Negócio e oferta

**O que vende:** um mapa astral personalizado, calculado para o dia, a hora e a
cidade de nascimento, com texto de leitura, entregue na área do cliente.

**Produto à venda:** só o **Mapa Astral Completo**.

- **Preço:** R$ 49,00, pagamento único. Pix, boleto ou cartão em até 12x.
- **Pergunta que responde:** "Quem eu sou?"
- **Página:** `/mapa/mapa-astral-completo`
- **Pede:** nome, data, **hora (obrigatória)** e cidade de nascimento.
- **13 partes:** Introdução ao seu mapa; O seu Sol; A sua Lua; O seu Ascendente;
  Como o trio conversa; Mente e comunicação; Amor e valores; Ação e desejo;
  Crescimento e desafios; Gerações; As 12 casas; Aspectos marcantes; Síntese.
- **Tamanho:** cerca de 10 mil palavras.
- **Inclui:** mandala interativa que destaca o que está sendo lido, tabelas de
  posições, leitura no celular e no computador, PDF para salvar e imprimir.
- **Entrega:** em geral em poucos minutos, com e-mail avisando.
- **Presente:** dá para comprar o mapa de outra pessoa com os dados dela.

Produtos prontos no sistema, mas **fora de venda** (não anunciar): Mapa
Profissional e Mapa do Amor e Sexo.

**Modelo:** compra avulsa. Sem assinatura, cupom, afiliado ou upsell hoje.

**Ciclo de compra [Premissa]:** curto, por impulso e curiosidade, decidido no
celular.

**Diferenciais verificáveis**

- Cálculo astronômico preciso: nos testes de referência, diferença de até 1 minuto
  de arco para mapas de mercado. Considera fuso e horário de verão da data.
- Leitura longa, em linguagem simples, com exemplos do dia a dia.
- Trata tensões com o lado difícil, o lado que vira força e o que fazer.
- Mandala interativa ligada ao texto.
- Preço único, sem assinatura.

**Contas do negócio**

| Item                              | Valor                                                                               |
| --------------------------------- | ----------------------------------------------------------------------------------- |
| Preço                             | R$ 49,00                                                                            |
| Taxa média do Mercado Pago        | cerca de 5% (R$ 2,45), informada pelo dono                                          |
| Custo do texto por mapa           | cerca de US$ 0,50, medido em testes (R$ 2,75 se o dólar for R$ 5,50 **[Premissa]**) |
| Sobra por venda antes de impostos | cerca de **R$ 43,80**                                                               |
| Impostos                          | **[Pendente]** com o contador                                                       |
| Custos fixos                      | Vercel Pro (US$ 20/mês), Supabase Pro                                               |

**Custo máximo por venda:** R$ 43,80 é o ponto em que o anúncio apenas se paga,
**antes** dos impostos e dos custos fixos. Descontar o imposto quando o contador
informar. A meta de custo por venda deve ficar bem abaixo, para sobrar margem.

## 3. Metas do projeto

| Item              | Situação                                                           |
| ----------------- | ------------------------------------------------------------------ |
| Meta e KPI        | **A calcular pelo squad** (pedido do dono)                         |
| Orçamento         | **Não definido:** o squad propõe cenários                          |
| Prazo de trabalho | Primeiros 90 dias **[Premissa]**                                   |
| Ponto de partida  | Zero: sem campanhas, sem artigos publicados, sem vendas de público |

**Sugestão para o especialista de growth [Premissa]:** tratar os primeiros 90 dias
como validação (descobrir custo por venda, conversão de cada etapa e o público que
compra), com cenários de R$ 1 mil, R$ 3 mil e R$ 10 mil por mês. Com preço de
R$ 49 e sem recompra, o custo por venda precisa ficar bem abaixo disso.

**Funil a medir:** visita → cadastro (`CompleteRegistration`) → tela de pagamento
(`InitiateCheckout`) → forma de pagamento (`AddPaymentInfo`) → compra (`Purchase`).

## 4. Públicos

**Base (do PRD):** brasileiros de 18 a 45 anos interessados em autoconhecimento, a
maioria no celular, que **já conhecem o próprio signo solar e querem ir além**.

O dono ainda **não sabe quem compra primeiro e quer testar**. As quatro personas
abaixo são **hipóteses [Premissa]**, montadas a partir dos temas do produto.

### A. "Quero me entender" (prioridade de teste 1)

- **Momento:** fase de mudança ou de perguntas sobre si.
- **Dor:** "os outros me veem de um jeito e eu me sinto de outro".
- **Quer:** nomear o que sente e por que age assim.
- **Objeções:** "é genérico como horóscopo"; "não entendo astrologia".
- **Resposta:** dez planetas, doze casas e linguagem simples, com exemplos.
- **Onde [Premissa]:** Instagram (Reels e carrosséis), busca por "mapa astral".

### B. "Meus padrões no amor" (prioridade 2)

- **Momento:** começo, fim ou repetição de um relacionamento.
- **Dor:** "caio sempre na mesma história".
- **Quer:** entender o que procura e como se protege.
- **Objeções:** "vai dizer com quem eu combino?". **Não vai:** não há sinastria nem
  compatibilidade.
- **Onde [Premissa]:** Instagram, TikTok, busca por Vênus, Marte e Lua.

### C. "Meu jeito de trabalhar" (prioridade 3)

- **Momento:** dúvida de carreira ou cansaço com a rotina.
- **Dor:** "não sei onde eu rendo mais".
- **Quer:** reconhecer talentos e o que motiva.
- **Cuidado:** não prometer vocação certa, emprego ou dinheiro.
- **Onde [Premissa]:** Instagram e busca por casa 10 e Meio do Céu.

### D. "Presente com significado"

- **Momento:** aniversário e datas comemorativas.
- **Dor:** presentes sem graça.
- **Quer:** algo pessoal e pronto na hora.
- **Objeção:** "preciso saber a hora da pessoa" (sim, é obrigatória).
- **Cuidado:** não há vale-presente: quem compra informa os dados do presenteado.

**Plano de teste [Premissa]:** Brasil, 18 a 45 anos, sem recorte de gênero no
início; comparar os ângulos A, B, C e D por criativo antes de segmentar público.

## 5. Marca e tom de voz

### Em uma frase

Uma pessoa que entende de astrologia conversando com calma com quem não entende:
acolhe, explica, dá exemplo e nunca decreta destino.

### Quatro dimensões

Escala de 1 a 5, a partir do mapa de exemplo, da página inicial e dos e-mails.

| Dimensão                         | Nota | Leitura                              |
| -------------------------------- | ---- | ------------------------------------ |
| Engraçado (1) × Sério (5)        | 4    | Leve, sem piada                      |
| Formal (1) × Informal (5)        | 4    | Conversa em "você", sem gíria        |
| Irreverente (5) × Respeitoso (1) | 1    | Muito respeitoso                     |
| Objetivo (1) × Entusiasmado (5)  | 2    | Caloroso, sem exclamação nem exagero |

**Pessoa:** "você" para o leitor; "nós" quando a marca fala do serviço.
**Emoji:** não usar no site, no mapa, no blog e nos e-mails. Em redes,
**[Premissa]** no máximo um, nunca os símbolos de signo em versão emoji.

### Regras de escrita

- Frases curtas: até 25 palavras, média perto de 17. Uma ideia por frase.
- Palavras do dia a dia. Termo técnico vem com uma frase de explicação.
- Toda afirmação sobre a pessoa vem com uma situação reconhecível.
- Todo desafio termina com uma direção prática, em tom de convite.
- Perguntas claras, concretas, uma por vez, até 15 palavras.
- Linguagem inclusiva: não supor gênero, orientação, estado civil ou profissão.
- Tendências e possibilidades ("você tende a…", "pode aparecer como…").
- Sempre "mapa astral" ou "Carta Celeste". **Nunca "relatório".**
- Não usar "cobrar" ou "cobrança" para pessoas: usar "exigir" ou "sustentar".
- Evitar fórmulas: "nos dias de hoje", "vamos mergulhar", "vale ressaltar", "em
  suma", "fio condutor".

### Palavras

- **Usar:** céu, momento em que você nasceu, mandala, retrato, tendências, seu
  jeito, descobrir, reconhecer, por dentro, dia a dia.
- **Evitar:** destino, previsão, garantido, revelação, segredo oculto, energia
  negativa, "os astros mandam", urgência e escassez.

### A marca diria

(trechos do site e do mapa de exemplo)

- "Seu céu, sua história."
- "Você é mais do que o seu signo."
- "Por que os outros te veem de um jeito e você se sente de outro?"
- "Não é um destino escrito. É um retrato de tendências, que você pode conhecer e
  usar a seu favor."
- "Tudo em linguagem simples, com exemplos do dia a dia. Sem precisar entender de
  astrologia."

### A marca não diria

(exemplos criados para orientar)

- "Descubra o que os astros reservam para o seu futuro!"
- "Seu signo explica tudo sobre você."
- "Últimas vagas, só hoje!"
- "Mercúrio retrógrado vai arruinar a sua semana."
- "Nosso astrólogo vai analisar o seu mapa." (é falso)
- "Faça seu mapa grátis."

### Frases e chamadas aprovadas

- **Título principal:** "Seu céu, sua história."
- **Sobretítulo:** "Mapa astral personalizado"
- **Botão de compra:** "Receber minha Carta Celeste" (um nome só; no menu,
  "Receber minha carta")
- **Botão secundário:** "Ver como é por dentro"
- **Fechamento:** "Seu céu já contava a sua história quando você nasceu. Falta você
  ler."
- **Os seis temas:** identidade; emoções; dinâmica relacional; comportamento;
  trabalho e talentos; tensões internas.
- **Os dez planetas em uma frase:** Sol, quem você é; Lua, o que sente; Mercúrio,
  como pensa; Vênus, como ama; Marte, como age; Júpiter, onde cresce; Saturno, o
  que amadurece; Urano, sua liberdade; Netuno, seus sonhos; Plutão, o que renasce.

**Perguntas dos temas (bons ganchos):** "O que você precisa para se sentir em
paz?" · "O que você procura no amor e onde costuma tropeçar?" · "Como você reage,
decide e recomeça?" · "Onde o seu jeito rende mais?" · "Por que parte de você puxa
para um lado e parte para o outro?"

## 6. Identidade visual e KV

### Conceito

**Astrolábio de latão sob o céu noturno.** Elegante, calmo, com precisão de
instrumento. Nada de neon, roxo místico, bola de cristal, cartas de tarô ou
estética de "esoterismo de banca".

### Cores (tema escuro é o padrão)

| Uso                  | Escuro    | Claro     |
| -------------------- | --------- | --------- |
| Fundo (azul-noite)   | `#151938` | `#EDEFF6` |
| Cartão               | `#1D2249` | `#FFFFFF` |
| Texto                | `#ECE6D6` | `#1B1F45` |
| Texto secundário     | `#A8A7C6` | `#585C7E` |
| **Latão** (destaque) | `#D4B06A` | `#8C6820` |
| Apoio                | `#272D5E` | `#E0E3F0` |

**Elementos** (só para astrologia): fogo `#EE8574`, terra `#A7C47C`, ar `#8DB6EE`,
água `#6CCCC6` (no claro: `#C4473A`, `#4F7A2D`, `#2F6DB5`, `#1E8584`).

**Botão principal:** fundo latão com texto azul-noite.

### Fontes (Google Fonts)

- **Títulos:** Cormorant Garamond, peso 600.
- **Texto:** Karla.
- **Símbolos astrológicos:** Noto Sans Symbols.

### Elementos do KV

- **Mandala** (a roda do mapa): é a imagem principal da marca.
- Constelações finas em latão, quase transparentes, e campo de estrelas.
- Planetas em órbita ao redor da mandala.
- Linhas finas, muito respiro, texto com alto contraste.

**Arquivos**

- Ícone: `app/icon.svg`
- Imagem de compartilhamento: `https://www.minhacartaceleste.com.br/opengraph-image`
- Constelações: `public/constellations/`
- Mandala para peças: capturar do mapa de exemplo (`/mapa/mapa-astral-completo` ou
  a seção "Dentro do seu mapa" da página inicial)

**Logotipo:** ainda será criado; até lá, a marca é o nome em Cormorant Garamond.
**[Pendente]** biblioteca de fotos.
**Regra:** peça com mandala usa **só o mapa fictício**
(08/12/2020, 18h30, Campinas), sempre identificado como "mapa de exemplo, dados
fictícios".

### O site

| Endereço                     | O que é                                                    |
| ---------------------------- | ---------------------------------------------------------- |
| `/`                          | Abertura, seis temas, mandala interativa, compra, planetas |
| `/mapa/mapa-astral-completo` | Página do produto (melhor destino de anúncio de oferta)    |
| `/cadastro`                  | Conta e dados de nascimento                                |
| `/blog`                      | Blog (ainda sem artigos)                                   |
| `/termos`, `/privacidade`    | Páginas legais                                             |

## 7. Pilares de mensagem

_Preenchida pelo especialista de growth._

## 8. Concorrentes

Busca rápida em 03/12/2026, feita de fora do Brasil. **Preços são indicativos e
precisam ser conferidos antes de qualquer comparação.** Não citar concorrente em
peça publicitária.

| Concorrente             | O que se sabe                                                                                                                                                                     | Fonte                                                                                                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Personare               | Mapa astral completo de cerca de 25 páginas, com amostra grátis; avulso aparece por cerca de R$ 59,93 em página de vale-presente; também vende consulta ao vivo (cerca de R$ 600) | [mapa](https://personare.com.br/astrologia/mapa-astral), [vale-presente](https://www.personare.com.br/vale-presente), [consulta](https://www.personare.com.br/servicos/produto/consulta-de-mapa-astral/) |
| Astrolink               | Aplicativo com mapa e horóscopo grátis; Premium mensal de R$ 19,90 e avulsos de cerca de R$ 69,90                                                                                 | [App Store](https://apps.apple.com/br/app/astrolink-mapa-astral/id1598327566)                                                                                                                            |
| Vendedores no Hotmart   | Mapas e consultorias em PDF, alguns com prazo de dias                                                                                                                             | [exemplo](https://hotmart.com/pt-br/marketplace/produtos/mapa-astral-consultoria-completa/D59315655K)                                                                                                    |
| Astro.com (Astrodienst) | Referência internacional, com relatórios pagos                                                                                                                                    | [site](https://www.astro.com)                                                                                                                                                                            |

**Leitura [Premissa]:** o espaço da marca é leitura longa, bonita e simples, pronta
em minutos, por preço único. Os grandes têm versões grátis e muita autoridade em
busca: competir por "mapa astral grátis" não faz sentido.

## 9. Plataformas e rastreamento

| Plataforma             | Situação                                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| Meta                   | Pixel `1182451747818162` e API de Conversões ativos; domínio verificado; conta "GTRL Marketing" |
| GA4                    | `G-5YN0FG4SE2`, navegador e servidor                                                            |
| Google Ads             | `AW-18611726074`, conversão de compra pela tag desde 03/12/2026; ainda sem registro             |
| GTM                    | Não usado: a instalação é direta no código                                                      |
| Search Console         | **[Pendente]** conferir e enviar o sitemap                                                      |
| Clarity                | Adiado                                                                                          |
| CRM / e-mail marketing | Não há. Só e-mails do pedido e da conta (Resend)                                                |
| Pagamento              | Mercado Pago, dentro do site                                                                    |

**Eventos:** `PageView`, `ViewContent` (página do produto),
`CompleteRegistration`/`sign_up`, `InitiateCheckout`, `AddPaymentInfo`,
`Purchase` (navegador e servidor, com deduplicação).

**Limites a considerar**

- Só mede quem aceita os cookies: as plataformas verão menos que o total.
- `ViewContent` não dispara na página inicial, onde também se compra.
- Com poucas vendas, otimizar campanha por cadastro e depois por compra.
- Nenhuma venda de público ainda: a primeira confirma o envio da conversão.
- Há um intermediário da Meta (OpenBridge) a conferir; ver `PENDENCIAS.md`.

**UTMs (padrão, sempre minúsculas e sem espaço)**

```text
utm_source=meta&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_term={{adset.name}}&utm_content={{ad.name}}
```

Orgânico: `utm_source=instagram&utm_medium=social&utm_campaign=nome`.

**Capacidade:** o texto do mapa depende de saldo na conta da Anthropic, recarregado
aos poucos. **Avisar o dono antes de subir verba.**

## 10. Histórico

Lançamento em dezembro de 2026. Não há resultados de mídia, orgânico ou redes. Houve
compras de teste (cartão e Pix), que não contam como resultado.

## 11. Restrições e aprovações

### Nunca (em anúncio, post, artigo ou página)

- Prometer previsão, futuro, cura, dinheiro, emprego, amor ou resultado.
- Oferecer o que não existe: grátis, amostra, prévia personalizada, calculadora,
  trânsitos, previsões, revolução solar, sinastria, compatibilidade, Quíron,
  Lilith, asteroides, atendimento com astrólogo.
- Dizer ou sugerir que um astrólogo humano escreve o mapa.
- Inventar depoimento, avaliação, número de clientes, desconto ou escassez (CDC).
- Falar de garantia ou reembolso (decisão atual do dono).
- Dar conselho médico, psicológico, financeiro ou jurídico.
- Usar o mapa de uma pessoa real, inclusive `docs/referencia/mapa-astral-completo-v3.md`.
- Usar dados de clientes em peças ou subir listas de clientes às plataformas.
- Apresentar a hora de nascimento como opcional.

### Inteligência artificial

A página inicial e os artigos **não mencionam IA** (exceção: o artigo de
metodologia, em uma frase). Termos e Privacidade informam o uso. Em anúncios, não
destacar nem negar **[Premissa]**: se perguntarem, responder a verdade.

### Políticas de anúncio

- Anunciar para maiores de 18 anos.
- A Meta restringe anúncios que afirmem ou sugiram atributos pessoais da pessoa.
  Evitar "Você que sofre com…", "Está solteira?". Preferir falar do produto ou
  fazer pergunta aberta sobre autoconhecimento.
- Conferir as políticas vigentes de cada plataforma antes de subir a campanha.

### Aviso obrigatório

> Conteúdo para autoconhecimento e entretenimento. Não substitui orientação médica,
> psicológica, financeira ou jurídica.

### Preço nas peças

Blog: **não** citar preço. **Anúncios: não mostrar preço** (decisão do dono, por
enquanto). Na página inicial, a abertura não mostra; o preço aparece na seção de
compra.

### Fluxo de aprovação

Squad produz → guardião da marca revisa → dono aprova → publica. Nada vai ao ar,
nem verba é gasta, sem aprovação do dono.

## 12. Pendências e premissas

**Perguntar ao dono**

1. Quantos seguidores e publicações o Instagram tem hoje?
2. Quanto pode investir no teste, e por quanto tempo?
3. Há fotos próprias? Quem vai criar o logotipo, e para quando?
4. Quem produz vídeos e artes? O dono aparece em vídeo?
5. Qual o imposto sobre cada venda?
6. Haverá cupom ou preço de lançamento?
7. Quem responde mensagens e comentários?

**Premissas a validar:** personas A a D, ciclo de compra curto, canais, prazo de 90
dias, cenários de verba e posicionamento frente aos concorrentes.

## Anexo — fontes dentro do projeto

| Arquivo                               | Para quê                                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `docs/blog/guia-editorial.md`         | regras do blog (voz, SEO, GEO)                                                                    |
| `docs/blog/calendario.md`             | pauta de 12 artigos já aprovada: **respeitar**                                                    |
| `docs/blog/fatos-e-definicoes.md`     | definições astrológicas e fatos. Está desatualizado sobre a hora de nascimento: ela é obrigatória |
| `docs/referencia/exemplo-ficticio.md` | amostra oficial do tom (mapa fictício)                                                            |
| `lib/reports/prompt.ts`               | regras de escrita do mapa                                                                         |
| `app/globals.css`                     | cores                                                                                             |
| `PENDENCIAS.md`                       | o que falta no produto                                                                            |
