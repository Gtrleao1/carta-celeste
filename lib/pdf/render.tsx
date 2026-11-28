import "server-only";

import { renderToBuffer } from "@react-pdf/renderer";

import { MapDocument, type MapPdfData, type PageIndex } from "./map-document";
import { registerFonts } from "./theme";

/**
 * Gera o PDF do mapa. Duas montagens: a primeira descobre em que página cada
 * parte começa; a segunda escreve esses números no sumário (que tem sempre o
 * mesmo tamanho, então as páginas não se movem).
 */
export async function renderMapPdf(data: MapPdfData): Promise<Buffer> {
  registerFonts();
  const pages: PageIndex = {};
  await renderToBuffer(<MapDocument data={data} index={pages} pages={{}} />);
  return renderToBuffer(<MapDocument data={data} index={{}} pages={pages} />);
}
