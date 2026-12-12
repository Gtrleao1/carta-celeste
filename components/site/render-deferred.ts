/**
 * A home adia o desenho das seções de baixo (`content-visibility`) e só estima a
 * altura delas, então a rolagem para um trecho parava antes ou depois do alvo.
 * Desenha todas de vez, para o destino sair certo.
 */
export function renderDeferred() {
  for (const el of document.querySelectorAll<HTMLElement>("[data-defer]")) {
    el.style.contentVisibility = "visible";
  }
}
