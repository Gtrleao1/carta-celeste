"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";

import { buttonVariants } from "@/components/ui/button";

/**
 * Ação secundária da leitura: baixa o PDF do mapa. É um link comum (funciona
 * também nos navegadores de dentro de outros aplicativos); como o arquivo leva
 * alguns segundos para ser montado, o botão avisa que está preparando.
 */
export function PdfButton({ href }: { href: string }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setBusy(false), 8000);
    return () => clearTimeout(timer);
  }, [busy]);

  return (
    <a
      href={href}
      download
      title="Baixar o mapa em PDF"
      aria-disabled={busy || undefined}
      onClick={(e) => {
        if (busy) e.preventDefault();
        else setBusy(true);
      }}
      className={buttonVariants({
        variant: "outline",
        size: "lg",
        className: "no-print h-11 w-full gap-2 aria-disabled:opacity-60 lg:h-9",
      })}
    >
      <Download aria-hidden="true" />
      <span aria-live="polite">
        {busy ? "Preparando o PDF…" : "Salvar PDF"}
      </span>
    </a>
  );
}
