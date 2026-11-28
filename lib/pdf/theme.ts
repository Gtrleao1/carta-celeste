/**
 * Cores e letras do PDF do mapa. Os valores são os mesmos tokens do site
 * (`app/globals.css`): páginas de texto claras (boas para imprimir) e capa e
 * encerramento em azul-noite com latão.
 */
import path from "node:path";

import { Font } from "@react-pdf/renderer";

export type Palette = {
  background: string;
  foreground: string;
  muted: string;
  primary: string;
  line: string;
  card: string;
  fire: string;
  earth: string;
  air: string;
  water: string;
};

export const PAPER: Palette = {
  background: "#fffdf8",
  foreground: "#1b1f45",
  muted: "#585c7e",
  primary: "#8c6820",
  line: "#dedbd4",
  card: "#f5f0e4",
  fire: "#c4473a",
  earth: "#4f7a2d",
  air: "#2f6db5",
  water: "#1e8584",
};

export const NIGHT: Palette = {
  background: "#151938",
  foreground: "#ece6d6",
  muted: "#a8a7c6",
  primary: "#d4b06a",
  line: "#363a56",
  card: "#1d2249",
  fire: "#ee8574",
  earth: "#a7c47c",
  air: "#8db6ee",
  water: "#6cccc6",
};

export const HEADING = "Cormorant";
export const BODY = "Karla";
export const SYMBOLS = "Simbolos";

let registered = false;

/** Registra as fontes uma vez por processo. */
export function registerFonts() {
  if (registered) return;
  const dir = path.join(process.cwd(), "app", "fonts");
  Font.register({
    family: HEADING,
    src: path.join(dir, "pdf", "cormorant-garamond-600.ttf"),
    fontWeight: 600,
  });
  Font.register({
    family: BODY,
    fonts: [
      { src: path.join(dir, "pdf", "karla-400.ttf"), fontWeight: 400 },
      { src: path.join(dir, "pdf", "karla-700.ttf"), fontWeight: 700 },
    ],
  });
  // TrueType: o gerador do PDF não desenha a versão WOFF2 do site.
  Font.register({
    family: SYMBOLS,
    src: path.join(dir, "pdf", "simbolos.ttf"),
  });
  // A separação silábica padrão é a do inglês e partiria palavras errado.
  Font.registerHyphenationCallback((word) => [word]);
  registered = true;
}

/** Troca sinais que as fontes do PDF não têm por equivalentes. */
export function printable(text: string): string {
  return (
    text
      .replace(/−/g, "-")
      .replace(/′/g, "’")
      .replace(/″/g, "”")
      .replace(/[︎️]/g, "")
      // Emojis saem; os símbolos astrológicos (U+2600–26FF) ficam.
      .replace(/(?![☀-⛿])\p{Extended_Pictographic}/gu, "")
  );
}
