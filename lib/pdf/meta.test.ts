import { describe, expect, it } from "vitest";

import { birthLines, pdfFileName } from "./meta";

describe("birthLines", () => {
  it("separa data e hora do local", () => {
    expect(
      birthLines("9 de maio de 2001, 11h12 (UTC−3), Campinas, SP"),
    ).toEqual(["9 de maio de 2001, 11h12 (UTC−3)", "Campinas, SP"]);
    expect(
      birthLines("9 de maio de 2001, hora desconhecida, Lisboa, Portugal"),
    ).toEqual(["9 de maio de 2001, hora desconhecida", "Lisboa, Portugal"]);
  });

  it("formato inesperado fica em uma linha", () => {
    expect(birthLines("qualquer texto")).toEqual(["qualquer texto"]);
  });
});

describe("pdfFileName", () => {
  it("tira acentos e sinais", () => {
    expect(pdfFileName("  José D'Ávila ")).toBe(
      "minha-carta-celeste-jose-d-avila.pdf",
    );
  });

  it("sem nome, usa só a marca", () => {
    expect(pdfFileName(null)).toBe("minha-carta-celeste.pdf");
    expect(pdfFileName("../..")).toBe("minha-carta-celeste.pdf");
  });
});
