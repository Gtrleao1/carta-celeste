import { Suspense } from "react";

import { HomeBlog } from "@/components/site/home-blog";
import { HeroScene } from "@/components/site/hero-scene";
import { ScrollToHash } from "@/components/site/scroll-to-hash";
import { AnchorLink } from "@/components/site/anchor-link";
import { SkyWheel } from "@/components/chart/sky-wheel";
import { BeyondSign } from "@/components/site/beyond-sign";
import { ReaderPreviewSection } from "@/components/site/reader-preview-section";
import { DeletedNotice } from "@/components/site/deleted-notice";
import { FeaturedProduct } from "@/components/site/featured-product";
import { IntroSplash } from "@/components/site/intro-splash";
import { PlanetOrbit } from "@/components/site/planet-orbit";
import { ProductCard } from "@/components/site/product-card";
import { buttonVariants } from "@/components/ui/button";
import { getLatestPosts } from "@/lib/blog/queries";
import { formatBRL } from "@/lib/format";
import { getActiveProducts } from "@/lib/products";
import { CTA_LABEL, TESTIMONIALS } from "@/lib/site-config";

// Página estática, regenerada a cada 5 minutos (produtos vêm do banco).
export const revalidate = 300;

const CTA = CTA_LABEL;

// Seções abaixo da dobra: o navegador só calcula estilo e layout delas quando
// chegam perto da tela (menos trabalho no carregamento).
const DEFER = "[content-visibility:auto] [contain-intrinsic-size:auto_900px]";

export default async function Home() {
  const [products, latestPosts] = await Promise.all([
    getActiveProducts(),
    getLatestPosts(3),
  ]);
  const lowestPrice = products.length
    ? Math.min(...products.map((p) => p.price_cents))
    : null;
  // Um único mapa à venda: a home vende só ele (vitrine em destaque).
  const single = products.length === 1 ? products[0] : null;
  const price = lowestPrice !== null ? formatBRL(lowestPrice) : null;

  return (
    <>
      <IntroSplash />
      <Suspense fallback={null}>
        <DeletedNotice />
      </Suspense>

      {/* 1. Hero: cenário pintado atrás, conteúdo no mesmo desenho de antes */}
      <div className="relative isolate">
        <HeroScene />
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pt-8 pb-28 md:min-h-[clamp(34rem,calc(100svh-4rem),54rem)] md:grid-cols-2 md:pt-6 md:pb-16">
          {/*
           * No computador o texto fica um pouco abaixo do centro da coluna (roda
           * e legenda), para não sobrar um vazio embaixo dele.
           */}
          <div className="grid gap-6 md:pt-8">
            <p className="text-primary text-sm font-medium tracking-widest uppercase">
              Mapa astral personalizado
            </p>
            <h1 className="text-5xl leading-[1.02] font-semibold sm:text-6xl lg:text-[clamp(3.5rem,6vw,5.5rem)]">
              Seu céu,
              <br />
              sua história.
            </h1>
            <svg
              className="text-primary -my-1"
              width="300"
              height="16"
              viewBox="0 0 300 16"
              aria-hidden="true"
            >
              <path
                d="M0 8H128M172 8H300"
                stroke="currentColor"
                strokeWidth="1"
              />
              <path d="M150 1l7 7-7 7-7-7z" fill="currentColor" />
              <circle cx="136" cy="8" r="2" fill="currentColor" />
              <circle cx="164" cy="8" r="2" fill="currentColor" />
            </svg>
            <p className="text-muted-foreground max-w-prose text-lg leading-relaxed">
              Uma leitura escrita só para você, a partir do céu do momento em
              que você nasceu. Descubra quem você é, como sente, como ama e por
              que age do seu jeito.
            </p>
            <div className="flex flex-wrap gap-3">
              <AnchorLink
                href="#mapas"
                className={
                  buttonVariants({ size: "lg" }) + " h-12 px-6 text-base"
                }
              >
                {CTA}
              </AnchorLink>
              <AnchorLink
                href="#mandala"
                className={
                  buttonVariants({ size: "lg", variant: "outline" }) +
                  " h-12 px-6 text-base"
                }
              >
                Ver como é por dentro
              </AnchorLink>
            </div>
            <p className="text-muted-foreground border-border/60 hidden max-w-[27em] border-t pt-4 text-sm md:block">
              A roda ao lado mostra o céu de hoje. O seu mapa usa o céu do dia,
              da hora e do lugar em que você nasceu.
            </p>
          </div>
          {/*
           * No computador a roda acompanha a altura da janela, para a abertura
           * (com a legenda) caber na primeira tela: uma roda maior que a tela
           * empurrava o texto para baixo e deixava um vazio sob o menu.
           */}
          <div className="relative mx-auto w-full max-w-[520px] md:max-w-[clamp(20rem,calc(100svh-12rem),32.5rem)]">
            {/* Luz azul suave atrás da roda (degradê, sem filtro de desfoque). */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[14%] -z-10 hidden bg-[radial-gradient(circle,rgb(86_150_235/0.34)_0,rgb(52_96_214/0.18)_38%,transparent_68%)] dark:block"
            />
            <SkyWheel />
          </div>
        </section>
      </div>

      <ScrollToHash />

      {/* 2. Muito além do seu signo solar (com os dez planetas em órbita) */}
      <div data-defer className={DEFER}>
        <BeyondSign buyHref="#mapas">
          <PlanetOrbit />
        </BeyondSign>
      </div>

      {/* 3. A mandala interativa */}
      <div data-defer className={DEFER}>
        <ReaderPreviewSection buyHref="#mapas" />
      </div>

      {/* 4. Vitrine: a Carta Celeste completa */}
      <section
        id="mapas"
        data-defer
        aria-labelledby="titulo-mapas"
        // Com um mapa só, no computador a seção cabe em uma tela.
        className={`mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-14 ${single ? "lg:scroll-mt-16 lg:py-3" : ""} ${DEFER}`}
      >
        {!single && (
          <>
            <h2 id="titulo-mapas" className="text-4xl font-semibold">
              Escolha o seu mapa
            </h2>
            <p className="text-muted-foreground mt-2 max-w-prose text-lg">
              Cada mapa responde a uma pergunta diferente. Todos são calculados
              para o dia, a hora e a cidade em que você nasceu.
            </p>
          </>
        )}
        {single ? (
          <FeaturedProduct product={single} />
        ) : products.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground mt-8">
            Os mapas estarão disponíveis em breve.
          </p>
        )}
      </section>

      {/* Depoimentos: só aparecem quando houver depoimentos reais em lib/site-config.ts */}
      {TESTIMONIALS.length > 0 && (
        <section
          aria-labelledby="titulo-depoimentos"
          className="mx-auto w-full max-w-6xl px-4 py-14"
        >
          <h2 id="titulo-depoimentos" className="text-4xl font-semibold">
            O que dizem os clientes
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.author}
                className="bg-card border-border grid gap-3 rounded-xl border p-6"
              >
                <blockquote className="leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="text-muted-foreground text-sm">
                  {t.author} · {t.product}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* 5. Últimos textos do blog (some se não houver nenhum publicado) */}
      <div data-defer className={DEFER}>
        <HomeBlog posts={latestPosts} />
      </div>

      {/* 6. Chamada final */}
      <section
        data-defer
        aria-labelledby="titulo-final"
        className={`mx-auto w-full max-w-3xl px-4 pt-6 pb-16 text-center ${DEFER}`}
      >
        <h2
          id="titulo-final"
          className="text-4xl font-semibold text-balance sm:text-5xl"
        >
          Seu céu já contava a sua história quando você nasceu. Falta você ler.
        </h2>
        <p className="text-muted-foreground mx-auto mt-4 max-w-prose text-lg">
          Em poucos minutos você sabe mais sobre quem você é, como sente e por
          que age do seu jeito.
        </p>
        <div className="mt-8">
          <AnchorLink
            href="#mapas"
            className={buttonVariants({ size: "lg" }) + " h-12 px-6 text-base"}
          >
            {CTA}
          </AnchorLink>
        </div>
        {price && (
          <p className="text-muted-foreground mt-3 text-sm">
            {price} · pagamento único · Pix, boleto ou cartão em até 12x
          </p>
        )}
      </section>
    </>
  );
}
