import { describe, expect, it } from "vitest";

import type { ChartData } from "@/lib/astro";

import {
  findAspectProblems,
  hasAspect,
  hasBrokenMarker,
  removeAspectProblems,
  resolveInstructions,
} from "./aspect-guard";

/** Mapa inventado só com o que a trava lê: planetas (signo e casa) e aspectos. */
const chart = {
  planets: [
    ["sun", "Sol", "Áries", 11],
    ["moon", "Lua", "Virgem", 4],
    ["mercury", "Mercúrio", "Áries", 11],
    ["venus", "Vênus", "Áries", 12],
    ["mars", "Marte", "Leão", 3],
    ["jupiter", "Júpiter", "Peixes", 10],
    ["saturn", "Saturno", "Libra", 5],
    ["uranus", "Urano", "Peixes", 11],
    ["neptune", "Netuno", "Aquário", 10],
    ["pluto", "Plutão", "Capricórnio", 8],
  ].map(([id, name, sign, house]) => ({ id, name, sign, house })),
  aspects: [
    ["sun", "square", "pluto"],
    ["sun", "opposition", "saturn"],
    ["sun", "trine", "mars"],
    ["moon", "opposition", "neptune"],
    ["moon", "trine", "pluto"],
    ["mercury", "conjunction", "venus"],
    ["venus", "sextile", "neptune"],
    ["mars", "sextile", "saturn"],
    ["mars", "trine", "uranus"],
    ["saturn", "opposition", "uranus"],
    ["saturn", "square", "pluto"],
  ].map(([planet_a, type, planet_b]) => ({ planet_a, type, planet_b })),
} as unknown as ChartData;

const claims = (text: string) =>
  findAspectProblems(text, chart).map((p) => p.claim);

describe("hasAspect", () => {
  it("vale nas duas ordens e respeita o tipo", () => {
    expect(hasAspect(chart, "Plutão", "Sol", "square")).toBe(true);
    expect(hasAspect(chart, "Sol", "Plutão", "trine")).toBe(false);
    expect(hasAspect(chart, "Marte", "Mercúrio")).toBe(false);
  });
});

describe("aspecto inventado no texto", () => {
  it.each([
    "Esse padrão ganha força com a quadratura entre Marte e Mercúrio, no sentido de pressionar a fala.",
    "A quadratura de Marte com Mercúrio pede pausa.",
    "Marte forma uma quadratura com Mercúrio.",
    "Mercúrio em quadratura com Marte acelera a fala.",
    "Na quadratura Marte e Mercúrio, a fala esquenta.",
    "Mercúrio quadratura Marte.",
    "Marte e Mercúrio formam uma quadratura.",
    "Marte está oposto a Mercúrio.",
    "A **quadratura** entre o seu Marte e o seu Mercúrio é forte.",
    "O sextil entre Sol e Plutão ajuda.",
    "O Ascendente em trígono com a Lua suaviza.",
    "Marte forma quadraturas com Mercúrio.",
  ])("pega: %s", (sentence) => {
    expect(claims(sentence)).toHaveLength(1);
  });

  it.each([
    "Mercúrio não forma aspecto com a Lua nem com Marte neste mapa.",
    "Neste mapa, Júpiter não forma um aspecto direto com a Lua.",
    "Não há quadratura entre Vênus e a Lua.",
    "Mercúrio influencia a fala, mas aqui o seu mapa não traz uma quadratura entre os dois.",
    "Mercúrio, em Sagitário, está em sextil com nenhum planeta.",
    "Aqui o mapa pede cuidado: os dados fornecidos não confirmam isso.",
    "Quanto a Marte, não há aspecto direto dele com Mercúrio nos seus dados.",
    "Júpiter não forma aspectos com outros planetas neste mapa.",
    "Netuno não faz quadraturas.",
  ])("pega comentário sobre a falta de aspecto: %s", (sentence) => {
    expect(claims(sentence).length).toBeGreaterThan(0);
  });

  it("pega o bloco aberto para uma dupla sem ligação", () => {
    expect(claims("### Mercúrio e Marte: coragem de falar")).toHaveLength(1);
    expect(claims("### Júpiter e a Lua: abrir portas")).toHaveLength(1);
    expect(claims("### Sol trígono Netuno")).toHaveLength(1);
  });

  it("um lado só: acusa quando o planeta não tem aquele aspecto", () => {
    expect(claims("O trígono com Mercúrio ajuda.")).toHaveLength(1);
    expect(claims("O trígono com Plutão ajuda.")).toHaveLength(0);
  });
});

describe("texto correto não é acusado", () => {
  it.each([
    "O Sol em quadratura com Plutão é um aspecto muito preciso.",
    "A quadratura entre Saturno e Plutão, próxima do exato, pede método.",
    "A oposição, próxima do exato, entre Sol e Saturno é sutil.",
    "O sextil de Marte com Saturno dá estrutura.",
    "A Lua forma trígono com Plutão.",
    "Lua trígono Plutão traz força.",
    "A Lua oposta a Netuno absorve o ambiente.",
    "Sol e Saturno estão em oposição.",
    "Mercúrio está em conjunção com Vênus, e o sextil entre Vênus e Netuno soma.",
    "Sol em oposição a Saturno e em quadratura com Plutão.",
    "O trígono de Marte com Urano também é muito preciso.",
    "Uma quadratura é um ângulo de tensão entre dois planetas.",
    "Sol e Mercúrio convivem na casa 11. Não há planetas na casa 2.",
    "### Sol e Marte: energia a favor",
    "### Sol e Mercúrio: pensar e ser",
    "### Sol e Lua: querer e sentir",
    "### Júpiter e Saturno: crescer e sustentar",
    "### Saturno em tensão com o Sol, Urano e Plutão",
    "### Mercúrio em Áries: pensar rápido",
  ])("%s", (sentence) => {
    expect(claims(sentence)).toEqual([]);
  });
});

describe("retirar o que está errado", () => {
  const section = [
    "### Mercúrio em Áries",
    "",
    "Sua mente é rápida.",
    "",
    "### Mercúrio e Marte: coragem de falar",
    "",
    "Mercúrio não forma aspecto com Marte neste mapa.",
    "",
    "Respire antes de responder.",
    "",
    "Ao fechar, imagine um carro com bom freio.",
  ].join("\n");

  it("tira o bloco do título errado e mantém o fechamento", () => {
    const out = removeAspectProblems(section, chart);
    expect(out).toBe(
      "### Mercúrio em Áries\n\nSua mente é rápida.\n\nAo fechar, imagine um carro com bom freio.",
    );
    expect(findAspectProblems(out, chart)).toEqual([]);
  });

  it("tira só o parágrafo com a afirmação falsa", () => {
    const text =
      "### Conflitos\n\nVocê aguenta bastante.\n\nA quadratura entre Marte e Mercúrio pesa.\n\nFale cedo.";
    expect(removeAspectProblems(text, chart)).toBe(
      "### Conflitos\n\nVocê aguenta bastante.\n\nFale cedo.",
    );
  });

  it("em lista, tira o item e mantém os outros juntos", () => {
    const text =
      "Direções:\n\n- Respire.\n- Use o trígono entre Lua e Marte.\n- Durma bem.";
    expect(removeAspectProblems(text, chart)).toBe(
      "Direções:\n\n- Respire.\n- Durma bem.",
    );
  });

  it("título que ficaria vazio também sai", () => {
    const text =
      "### Foco\n\nA quadratura entre Marte e Mercúrio pesa.\n\n### Rotina\n\nDurma bem.";
    expect(removeAspectProblems(text, chart)).toBe("### Rotina\n\nDurma bem.");
  });

  it("texto certo sai igual", () => {
    const ok = "### Sol\n\nO Sol em quadratura com Plutão transforma.";
    expect(removeAspectProblems(ok, chart)).toBe(ok);
  });
});

describe("instruções condicionais", () => {
  const text =
    "Interprete Marte. [[se Marte quadratura Mercúrio]]Explique a fala. [[fim]][[se Marte trígono|sextil Saturno]]Mostre o apoio. [[fim]]" +
    "[[se Júpiter aspecto Lua]]Fale do humor. [[fim]]Feche com um convite.";

  it("só o trecho do aspecto que existe vai para a IA", () => {
    expect(resolveInstructions(text, chart)).toBe(
      "Interprete Marte. Mostre o apoio. Feche com um convite.",
    );
  });

  it("marcação quebrada nunca chega à IA", () => {
    const broken = "Antes. [[se Marte quadratura Lua]]Trecho sem fim.";
    expect(hasBrokenMarker(broken)).toBe(true);
    expect(resolveInstructions(broken, chart)).toBe("Antes.");
    expect(hasBrokenMarker("[[se Marte algo Lua]]x[[fim]]")).toBe(true);
    expect(hasBrokenMarker(text)).toBe(false);
    expect(hasBrokenMarker("Sem marcação.")).toBe(false);
  });
});
