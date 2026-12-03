/**
 * Dados institucionais do site. Os campos `null` aparecem nas páginas legais
 * como "a definir" e precisam ser preenchidos antes do lançamento
 * (ver "Perguntas em aberto" do PRD: CNPJ, domínio, e-mail de contato).
 */
export const SITE = {
  /** Nome da marca. "Sua Carta Celeste", nos textos, é o mapa que a pessoa recebe. */
  name: "Minha Carta Celeste",
  description:
    "Seu mapa astral personalizado, calculado com precisão astronômica para o dia, a hora e a cidade em que você nasceu. Pronto em minutos na sua área do cliente.",
  /** Razão social do responsável pelo site, como no cadastro do CNPJ. */
  legalName: "GT MARKETING DIGITAL E GESTAO DE MIDIA LTDA" as string | null,
  /** CNPJ do responsável. */
  cnpj: "31.003.935/0001-55" as string | null,
  /** Endereço da sede (o comércio eletrônico precisa exibi-lo). */
  address:
    "Rua Comendador Torlogo Dauntre, 74, sala 1207, Cambuí, Campinas/SP, CEP 13025-270" as
      string | null,
  /** E-mail para contato e para exercer direitos da LGPD. */
  contactEmail: "contato@minhacartaceleste.com.br" as string | null,
  legalUpdatedAt: "3 de dezembro de 2026",
};

/**
 * Nome único da ação principal (comprar) em botões do site. O menu usa a versão
 * curta "Receber minha carta". Mudou o texto? Mude só aqui.
 */
export const CTA_LABEL = "Receber minha Carta Celeste";

export const DISCLAIMER =
  "Conteúdo para autoconhecimento e entretenimento. Não substitui orientação médica, psicológica, financeira ou jurídica.";

export type Testimonial = {
  quote: string;
  /** Nome, idade e cidade, como o cliente autorizou, ex.: "Mariana, 29, São Paulo". */
  author: string;
  /** Qual mapa a pessoa fez. */
  product: string;
};

/**
 * Depoimentos exibidos na home. A seção só aparece quando há itens aqui.
 * Use SOMENTE depoimentos reais, com autorização por escrito de quem os deu:
 * depoimento inventado é publicidade enganosa (CDC, art. 37).
 */
export const TESTIMONIALS: Testimonial[] = [];
