/** Textos do PDF que não dependem do desenho: nascimento e nome do arquivo. */

/**
 * "9 de novembro de 2004, 11h12 (UTC−2), Campinas, SP" em duas linhas para a
 * capa: quando (data e hora) e onde.
 */
export function birthLines(summary: string): string[] {
  const m = /^(.*?(?:\(UTC[^)]*\)|hora desconhecida)), (.+)$/.exec(summary);
  return m ? [m[1], m[2]] : [summary];
}

/** `minha-carta-celeste-ana-exemplo.pdf` (sem acentos nem sinais). */
export function pdfFileName(personName: string | null): string {
  const slug = (personName ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `minha-carta-celeste${slug ? `-${slug}` : ""}.pdf`;
}
