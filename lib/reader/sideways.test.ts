import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { SIDEWAYS_QUERY } from "./sideways";

describe("celular deitado", () => {
  it("a variante do CSS usa a mesma consulta que o leitor", () => {
    const css = readFileSync("app/globals.css", "utf8").replace(/\s+/g, " ");
    expect(css).toContain(
      `@custom-variant deitado { @media ${SIDEWAYS_QUERY} { @slot; } }`,
    );
  });
});
