"use client";

import { useEffect } from "react";

import { renderDeferred } from "@/components/site/render-deferred";

/**
 * Home aberta já num trecho (`/#mapas`, vindo do blog, de um anúncio ou de um
 * endereço antigo): alinha a tela nele. Não renderiza nada.
 */
export function ScrollToHash() {
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    renderDeferred();
    target.scrollIntoView();
  }, []);
  return null;
}
