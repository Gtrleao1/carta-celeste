/* eslint-disable @next/next/no-img-element -- arquivos já no tamanho em que aparecem (public/kv/web); sem hidratação extra */
import type { CSSProperties } from "react";

import { HomeOrderForm } from "@/components/site/home-order-form";
import { TrackViewContent } from "@/components/tracking/track-view";
import { formatBRL } from "@/lib/format";
import type { Product } from "@/lib/products";
import { DISCLAIMER } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const BENEFITS = [
  "Calculado para o dia, a hora e a cidade em que você nasceu",
  "Com a mandala interativa do seu mapa",
  "Pronto em poucos minutos, na sua área do cliente",
  "Para ler no celular e imprimir ou salvar em PDF",
  "Pagamento seguro pelo Mercado Pago",
];

function Benefits({ className }: { className: string }) {
  return (
    <ul className={cn("text-muted-foreground gap-2 text-sm", className)}>
      {BENEFITS.map((text) => (
        <li key={text} className="flex gap-2">
          <span aria-hidden="true" className="text-primary">
            ✓
          </span>
          {text}
        </li>
      ))}
    </ul>
  );
}

/**
 * Vitrine para quando o site vende um único mapa: o produto ocupa a seção
 * inteira, com o que vem nele, o preço e o botão de compra. Com mais de um
 * produto ativo, a home volta a mostrar os cartões (`ProductCard`).
 *
 * No computador (decisão do dono) a seção cabe em uma tela: título e conteúdo à
 * esquerda, quadro de compra à direita, os dois com a mesma altura. No celular
 * a ordem é título, quadro de compra e conteúdo.
 */
export function FeaturedProduct({ product }: { product: Product }) {
  const parts = product.sections.length;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-3">
      <TrackViewContent
        value={product.price_cents / 100}
        item={{
          item_id: product.id,
          item_name: product.name,
          price: product.price_cents / 100,
        }}
      />
      <h2 id="titulo-mapas" className="text-4xl font-semibold">
        Sua Carta Celeste completa
      </h2>

      <aside className="kv-frame bg-card grid content-start gap-4 rounded-[10px] p-6 shadow-[0_30px_60px_-34px_rgb(0_0_0/0.8)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:gap-3 lg:p-4">
        {/* Frasco da botica no canto (enfeite). */}
        <img
          src="/kv/web/c-emocoes.webp"
          alt=""
          decoding="async"
          loading="lazy"
          width="214"
          height="260"
          className="kv-vial pointer-events-none absolute -top-9 right-5 hidden h-[96px] w-auto drop-shadow-[0_12px_14px_rgb(0_0_0/0.55)] sm:block"
        />
        <div className="lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-3">
          <p className="font-heading text-primary text-5xl font-semibold lg:text-4xl">
            {formatBRL(product.price_cents)}
          </p>
          <p className="text-muted-foreground mt-1 text-sm lg:mt-0 lg:text-xs">
            Pagamento único · Pix, boleto ou cartão em até 12x
          </p>
        </div>
        <Benefits className="grid lg:hidden" />
        <HomeOrderForm slug={product.slug} />
        <p className="text-muted-foreground text-xs lg:hidden">{DISCLAIMER}</p>
      </aside>

      <div className="grid content-start gap-6 lg:flex lg:flex-col lg:justify-between lg:gap-3">
        <div className="grid gap-6 lg:gap-2">
          {product.tagline && (
            <p className="text-primary text-sm font-medium tracking-wide">
              {product.tagline}
            </p>
          )}
          <p className="text-lg leading-relaxed lg:text-base">
            {product.short_description}
          </p>
        </div>

        {parts > 0 && (
          <div className="grid gap-3 lg:gap-2">
            <h3 className="font-heading text-2xl font-semibold lg:text-xl">
              O que vem no seu mapa
            </h3>
            <p className="text-muted-foreground lg:text-sm">
              Uma leitura completa em {parts} partes, com a roda do seu mapa e
              as tabelas de posições.
            </p>
            {/* Em colunas no computador, a numeração desce cada coluna. */}
            <ol
              className="grid gap-x-8 sm:grid-cols-2 lg:grid-flow-col lg:[grid-template-rows:repeat(var(--rows-2),auto)] lg:gap-x-5 xl:grid-cols-3 xl:[grid-template-rows:repeat(var(--rows-3),auto)]"
              style={
                {
                  "--rows-2": Math.ceil(parts / 2),
                  "--rows-3": Math.ceil(parts / 3),
                } as CSSProperties
              }
            >
              {product.sections.map((s, i) => (
                <li
                  key={s.key}
                  className="border-border/60 flex gap-3 border-b py-2.5 lg:gap-2 lg:py-1.5 lg:text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="text-primary font-heading w-6 shrink-0 lg:w-5"
                  >
                    {i + 1}
                  </span>
                  {s.title}
                </li>
              ))}
            </ol>
          </div>
        )}

        {product.focus_points.length > 0 && (
          <ul
            className="flex flex-wrap gap-2 lg:hidden"
            aria-label="Pontos analisados"
          >
            {product.focus_points.map((point) => (
              <li
                key={point}
                className="border-border text-muted-foreground rounded-full border px-3 py-1 text-sm"
              >
                {point}
              </li>
            ))}
          </ul>
        )}

        <Benefits className="hidden grid-cols-2 gap-x-5 gap-y-1 text-[0.8125rem] leading-snug lg:grid" />
        <p className="text-muted-foreground hidden text-xs lg:block">
          {DISCLAIMER}
        </p>
      </div>
    </div>
  );
}
