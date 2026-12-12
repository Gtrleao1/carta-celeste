"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";

type Props = ComponentProps<"a"> & { href: string };

/**
 * A home adia o desenho das seções de baixo (`content-visibility`) e só estima a
 * altura delas, então a rolagem para um trecho parava antes ou depois do alvo.
 * No clique, desenha todas de vez, antes de o navegador calcular o destino.
 */
function renderDeferred() {
  for (const el of document.querySelectorAll<HTMLElement>("[data-defer]")) {
    el.style.contentVisibility = "visible";
  }
}

/**
 * Link para um trecho de página. Na própria página é um `<a>` comum: o `Link`
 * do Next não rola de novo quando o endereço já termina no mesmo `#trecho`, e o
 * botão de compra parava de responder depois do primeiro clique.
 */
export function AnchorLink({ href, onClick, ...props }: Props) {
  const pathname = usePathname();
  const anchor = href.startsWith("#")
    ? href
    : pathname === "/" && href.startsWith("/#")
      ? href.slice(1)
      : null;

  if (!anchor) return <Link href={href} onClick={onClick} {...props} />;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    renderDeferred();
    onClick?.(event);
  };
  return <a href={anchor} onClick={handleClick} {...props} />;
}
