/**
 * Importa um artigo de um único arquivo HTML, no navegador do admin. O HTML não
 * é guardado: ele é limpo aqui e convertido pelo editor para o JSON de sempre
 * (e o servidor ainda passa tudo por `sanitizeDoc`). Imagens embutidas no
 * arquivo (`data:`) sobem para o Storage; imagens de outros endereços ou
 * caminhos do computador não entram.
 */

import { isAllowedImageSrc } from "@/lib/blog/content";
import type { UploadedImage } from "@/lib/blog/upload-image";

export const MAX_HTML_BYTES = 20 * 1024 * 1024;

export type ImportedPost = {
  title: string;
  excerpt: string;
  cover: { url: string; alt: string } | null;
  /** HTML limpo, para o editor converter. */
  html: string;
  /** Imagens que ficaram de fora. */
  skippedImages: number;
  /** Motivo do primeiro envio que falhou. */
  uploadError: string | null;
};

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** `data:image/...;base64,...` vira arquivo; qualquer outra coisa, `null`. */
export function dataUrlToFile(src: string): File | null {
  const match = /^data:(image\/[a-z]+);base64,([\s\S]+)$/i.exec(src.trim());
  if (!match) return null;
  const type = match[1].toLowerCase();
  const ext = EXT[type];
  if (!ext) return null;
  try {
    const binary = atob(match[2].replace(/\s/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new File([bytes], `imagem.${ext}`, { type });
  } catch {
    return null;
  }
}

function rename(el: Element, tag: string) {
  const next = el.ownerDocument.createElement(tag);
  next.append(...el.childNodes);
  el.replaceWith(next);
}

/** A imagem vem antes de qualquer texto? Então é a capa do artigo. */
function leadingImage(body: HTMLElement): HTMLImageElement | null {
  const walker = body.ownerDocument.createTreeWalker(body);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeName === "IMG") return node as HTMLImageElement;
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) break;
  }
  return null;
}

export async function importHtml(
  source: string,
  {
    upload,
    wantCover,
  }: {
    upload: (file: File) => Promise<UploadedImage>;
    wantCover: boolean;
  },
): Promise<ImportedPost> {
  // O DOMParser não executa scripts nem carrega imagens.
  const doc = new DOMParser().parseFromString(source, "text/html");
  const body = doc.body;
  body
    .querySelectorAll("script,style,noscript,template,iframe,nav,form")
    .forEach((el) => el.remove());

  const heading = body.querySelector("h1");
  const title = (heading?.textContent || doc.title || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
  heading?.remove();
  body.querySelectorAll("h1").forEach((el) => rename(el, "h2"));
  body.querySelectorAll("h4,h5,h6").forEach((el) => rename(el, "h3"));

  const excerpt = (
    doc.querySelector('meta[name="description"]')?.getAttribute("content") ?? ""
  )
    .trim()
    .slice(0, 400);

  const first = wantCover ? leadingImage(body) : null;
  let cover: ImportedPost["cover"] = null;
  let skippedImages = 0;
  let uploadError: string | null = null;

  for (const img of Array.from(body.querySelectorAll("img"))) {
    const src = img.getAttribute("src") ?? "";
    let url = isAllowedImageSrc(src) ? src : null;
    const file = url ? null : dataUrlToFile(src);
    if (file) {
      try {
        const sent = await upload(file);
        url = sent.url;
        if (sent.width && sent.height) {
          img.setAttribute("width", String(sent.width));
          img.setAttribute("height", String(sent.height));
        }
      } catch (e) {
        uploadError ??=
          e instanceof Error ? e.message : "Não foi possível enviar a imagem.";
      }
    }
    if (!url) {
      skippedImages++;
      img.remove();
    } else if (img === first) {
      cover = { url, alt: (img.getAttribute("alt") ?? "").slice(0, 300) };
      img.remove();
    } else {
      img.setAttribute("src", url);
    }
  }

  return {
    title,
    excerpt,
    cover,
    html: body.innerHTML.trim(),
    skippedImages,
    uploadError,
  };
}
