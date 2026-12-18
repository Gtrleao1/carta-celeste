import { describe, expect, it } from "vitest";

import { computeChart } from "@/lib/astro";
import { sampleChart } from "@/lib/sample-chart";

import { angularDistance } from "./geometry";
import { renderChartWheelSvg } from "./svg";

const render = (chart = sampleChart, animated = false) =>
  renderChartWheelSvg(chart, { animated });

/** Ângulos exibidos de cada planeta (atributo data-angle). */
const shownAngles = (html: string) =>
  [...html.matchAll(/data-angle="([\d.]+)"/g)].map((m) => Number(m[1]));

describe("roda do mapa — caso Referência 1", () => {
  const html = render();

  it("é uma imagem acessível, com título e descrição do mapa", () => {
    expect(html).toContain('role="img"');
    expect(html).toContain("aria-labelledby=");
    expect(html).toContain("Ascendente em Sagitário");
    expect(html).toContain("Sol em Câncer");
    expect(html).toContain("Lua em Aquário");
  });

  it("desenha os 10 planetas e o Nodo Norte", () => {
    expect(html.match(/data-planet="/g)).toHaveLength(11);
  });

  it("cada planeta mostra o nome ao passar o mouse", () => {
    for (const planet of sampleChart.planets) {
      expect(html).toMatch(
        new RegExp(
          `data-planet="${planet.id}"[^>]*><title>${planet.name}</title>`,
        ),
      );
    }
  });

  it("não sobrepõe planetas: no mínimo 9° entre vizinhos", () => {
    const angles = shownAngles(html).sort((a, b) => a - b);
    expect(angles).toHaveLength(11);
    angles.forEach((a, i) => {
      const next = angles[(i + 1) % angles.length];
      expect(angularDistance(a, next)).toBeGreaterThanOrEqual(9 - 0.02);
    });
  });

  it("desenha eixos, cúspides e números das 12 casas", () => {
    for (const label of ["AC", "MC", "DC", "FC"]) {
      expect(html).toContain(`>${label}</text>`);
    }
    for (let h = 1; h <= 12; h++) expect(html).toContain(`>${h}</text>`);
  });

  it("usa a versão de texto dos símbolos (sem emoji)", () => {
    expect(html).toContain("︎");
  });

  it("desenha linhas de aspecto harmônicas (azul) e tensas (vermelho)", () => {
    expect(html).toContain("stroke-air");
    expect(html).toContain("stroke-fire");
  });

  it("só anima quando pedido", () => {
    expect(html).not.toContain("wheel-animated");
    expect(render(sampleChart, true)).toContain("wheel-animated");
  });

  it("é um SVG bem formado e fechado", () => {
    expect(html.startsWith("<svg ")).toBe(true);
    expect(html.endsWith("</svg>")).toBe(true);
    expect(html.match(/<g[ >]/g)?.length).toBe(html.match(/<\/g>/g)?.length);
  });

  it("escapa o título (nada de HTML vindo de fora)", () => {
    const evil = renderChartWheelSvg(sampleChart, {
      title: '"><script>alert(1)</script>',
      className: '" onload="x',
    });
    expect(evil).not.toContain("<script>");
    expect(evil).not.toContain('" onload="x');
    expect(evil).toContain("&lt;script&gt;");
  });
});

describe("roda do mapa — modo céu em movimento", () => {
  const sky = renderChartWheelSvg(sampleChart, { sky: true, animated: true });

  it("tem destaque para 12 signos e 12 casas, apagados por padrão", () => {
    expect(sky.match(/data-hl-sign="/g)).toHaveLength(12);
    expect(sky.match(/data-hl-house="/g)).toHaveLength(12);
    expect(sky).toContain("wheel-hl");
  });

  it("marca os planetas para o navegador mover (grupo, ângulo e símbolo)", () => {
    expect(sky).toContain("data-planets");
    // 11 símbolos, mais o ℞ de cada planeta retrógrado (também em pé).
    const retro = sampleChart.planets.filter((p) => p.retrograde).length;
    expect(sky.match(/data-glyph/g)).toHaveLength(11 + retro);
    expect(sky.match(/data-angle="/g)).toHaveLength(11);
  });

  it("sem graus, que ficariam desatualizados com os planetas andando", () => {
    expect(sky).not.toMatch(/>\d+°<\/text>/);
  });

  it("desenha aspectos em 3 caminhos que o navegador acompanha, nunca os da Lua", () => {
    const moon = sampleChart.planets.findIndex((p) => p.id === "moon");
    expect(sky.match(/data-sky-lines=""/g)).toHaveLength(2);
    expect(sky).toContain("data-sky-dots");
    const pairs = [...sky.matchAll(/data-pairs="([^"]*)"/g)]
      .flatMap((m) => m[1].split(","))
      .filter(Boolean)
      .map((p) => p.split("-").map(Number));
    expect(pairs.length).toBeGreaterThan(0);
    for (const [a, b] of pairs) {
      expect(a).not.toBe(moon);
      expect(b).not.toBe(moon);
    }
    expect(render()).not.toContain("data-sky-lines");
  });

  it("separa o que se mexe numa segunda camada, para a roda parada pintar uma vez", () => {
    expect(sky.match(/<svg /g)).toHaveLength(2);
    const [still, moving] = sky.split("data-wheel-moving");
    expect(still).not.toContain("data-planet=");
    expect(moving).toContain("data-planet=");
    // Só os planetas pintados (cópias leves) ficam na camada que se mexe.
    const movingHrefs = [...moving.matchAll(/<image href="([^"]+)"/g)].map(
      (m) => m[1],
    );
    expect(movingHrefs.length).toBeGreaterThan(0);
    for (const h of movingHrefs)
      expect(h).toMatch(/^\/kv\/roda\/p-[a-z]+\.webp$/);
    expect(still).toContain("/kv/roda/ceu.webp");
  });

  it("só traz imagens do próprio site, pintadas pelo código (planetas e céu)", () => {
    const hrefs = [...sky.matchAll(/<image href="([^"]+)"/g)].map((m) => m[1]);
    // 10 planetas pintados (o Nodo Norte fica só com o símbolo) + o céu do centro.
    expect(hrefs).toHaveLength(11);
    for (const h of hrefs) expect(h).toMatch(/^\/kv\/roda\/(p-)?[a-z]+\.webp$/);
    expect(render()).not.toContain("<image");
  });

  it("continua sendo um SVG bem formado", () => {
    expect(sky.match(/<g[ >]/g)?.length).toBe(sky.match(/<\/g>/g)?.length);
  });

  it("o modo comum não ganha camadas de destaque", () => {
    expect(render()).not.toContain("data-hl-sign");
    expect(render()).not.toContain("data-planets");
  });

  it("sem hora de nascimento não há destaque de casas", () => {
    const noTime = computeChart({
      birthDate: "1995-07-14",
      birthTime: null,
      timezone: "America/Sao_Paulo",
      latitude: -22.91,
      longitude: -47.06,
      houseSystem: "placidus",
    });
    const html = renderChartWheelSvg(noTime, { sky: true });
    expect(html.match(/data-hl-sign="/g)).toHaveLength(12);
    expect(html).not.toContain("data-hl-house");
  });
});

describe("roda do mapa — sem hora de nascimento", () => {
  const chart = computeChart({
    birthDate: "1995-07-14",
    birthTime: null,
    timezone: "America/Sao_Paulo",
    latitude: -22.91,
    longitude: -47.06,
    houseSystem: "placidus",
  });
  const html = render(chart);

  it("não desenha eixos nem casas", () => {
    expect(html).not.toContain(">AC</text>");
    expect(html).not.toContain(">MC</text>");
    expect(html).not.toContain(">1</text>");
    expect(html).not.toContain("Ascendente em");
  });

  it("continua desenhando os planetas, sem sobreposição", () => {
    const angles = shownAngles(html).sort((a, b) => a - b);
    expect(angles).toHaveLength(11);
    angles.forEach((a, i) => {
      expect(
        angularDistance(a, angles[(i + 1) % angles.length]),
      ).toBeGreaterThanOrEqual(9 - 0.02);
    });
  });
});
