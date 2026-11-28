// @vitest-environment node
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { exampleChart } from "@/lib/example-chart";

import type { MapPdfData } from "./map-document";
import { renderMapPdf } from "./render";
import { paintOf, parseSvg } from "./wheel";
import { PAPER, printable } from "./theme";

/** Chaves das partes do Mapa Astral Completo (definem o símbolo de cada uma). */
const KEYS = [
  "introducao",
  "sol",
  "lua",
  "ascendente",
  "trio",
  "mente-comunicacao",
  "amor-valores",
  "acao-desejo",
  "crescimento-desafios",
  "geracoes",
  "casas",
  "aspectos",
  "sintese",
];

/** O texto do mapa de exemplo (fictício), separado nas partes. */
const sections = readFileSync(
  join(process.cwd(), "docs", "referencia", "exemplo-ficticio.md"),
  "utf8",
)
  .replace(/\r\n/g, "\n")
  .split(/^## /m)
  .filter(Boolean)
  .map((chunk, i) => {
    const [title, ...rest] = chunk.split("\n");
    return { key: KEYS[i], title, content: rest.join("\n").trim() };
  });

const data: MapPdfData = {
  productName: "Mapa Astral Completo",
  personName: "Ana Exemplo",
  birthLines: ["8 de dezembro de 2020, 18h30 (UTC−3)", "Campinas, SP"],
  chart: exampleChart,
  sections,
  siteHost: "www.minhacartaceleste.com.br",
};

const pageCount = (pdf: Buffer) =>
  (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s])/g) ?? []).length;

describe("roda do mapa no PDF", () => {
  it("lê o SVG e traduz as classes em cores", () => {
    const svg = parseSvg(
      '<svg viewBox="0 0 10 10"><g><text x="1" class="fill-fire">♈</text></g></svg>',
    );
    expect(svg.attrs.viewBox).toBe("0 0 10 10");
    expect(svg.children[0].children[0]).toMatchObject({
      tag: "text",
      text: "♈",
    });
    expect(paintOf("fill-fire/20 stroke-border", PAPER)).toEqual({
      fill: PAPER.fire,
      fillOpacity: 0.2,
      stroke: PAPER.line,
    });
  });

  it("troca os sinais que as fontes não têm", () => {
    expect(printable("UTC−3 17°15′ ♈︎ ok ✨")).toBe("UTC-3 17°15’ ♈ ok ");
  });
});

describe("renderMapPdf", () => {
  it("gera o mapa completo em um arquivo leve", async () => {
    const pdf = await renderMapPdf(data);
    // Só para conferir o desenho à mão: PDF_OUT=caminho npx vitest run lib/pdf
    if (process.env.PDF_OUT) writeFileSync(process.env.PDF_OUT, pdf);

    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    // Capa, sumário, céu, 13 partes (várias com mais de uma página), posições
    // e encerramento.
    expect(pageCount(pdf)).toBeGreaterThan(20);
    expect(pageCount(pdf)).toBeLessThan(50);
    // A Vercel limita a resposta a 4,5 MB.
    expect(pdf.length).toBeLessThan(2_000_000);
  }, 60_000);

  it("sem hora de nascimento e sem nome também gera", async () => {
    const pdf = await renderMapPdf({
      ...data,
      personName: null,
      birthLines: [],
      chart: {
        ...exampleChart,
        time_unknown: true,
        ascendant: null,
        midheaven: null,
        cusps: null,
        house_rulers: null,
        planets: exampleChart.planets.map((p) => ({ ...p, house: null })),
      },
      sections: sections.slice(0, 1),
    });
    expect(pageCount(pdf)).toBeGreaterThan(4);
  }, 60_000);
});
