"use client";

import { useEffect, useRef, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { UPRIGHT_PHONE_QUERY } from "@/lib/reader/sideways";

/** Marca, neste aparelho, que o aviso já foi mostrado. */
const SEEN_KEY = "cc_girar";
/** Espera para a página aparecer antes do aviso. */
const SHOW_AFTER_MS = 800;
/** Um pouco mais que as três voltas da animação (`app/globals.css`). */
const CLOSE_AFTER_MS = 7500;

/**
 * Aviso de tela inteira, só no celular em pé: mostra o aparelho girando e a
 * mandala passando para o lado do texto. Aparece uma vez por aparelho e some
 * com um toque, com Esc, ao girar o celular ou sozinho depois da animação. Com
 * "reduzir movimento" fica parado, já no desenho deitado, até a pessoa fechar.
 */
export function RotateHint() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!window.matchMedia(UPRIGHT_PHONE_QUERY).matches) return;
    try {
      if (localStorage.getItem(SEEN_KEY)) return;
    } catch {
      // Armazenamento bloqueado: o aviso aparece, só não é lembrado.
    }
    const timer = window.setTimeout(() => {
      // A pessoa pode ter girado o celular durante a espera.
      if (!window.matchMedia(UPRIGHT_PHONE_QUERY).matches) return;
      setOpen(true);
      try {
        localStorage.setItem(SEEN_KEY, "1");
      } catch {}
    }, SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    if (!dialog.open) dialog.showModal();
    const media = window.matchMedia(UPRIGHT_PHONE_QUERY);
    const onTurn = () => {
      if (!media.matches) setOpen(false);
    };
    media.addEventListener("change", onTurn);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = still
      ? undefined
      : window.setTimeout(() => setOpen(false), CLOSE_AFTER_MS);
    return () => {
      media.removeEventListener("change", onTurn);
      window.clearTimeout(timer);
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      aria-labelledby="girar-titulo"
      aria-describedby="girar-texto"
      onClose={() => setOpen(false)}
      onClick={() => setOpen(false)}
      className="no-print rotate-hint bg-background text-foreground m-0 h-dvh max-h-dvh w-full max-w-none border-0 p-0"
    >
      <div className="grid h-full content-center justify-items-center gap-5 px-8 text-center">
        <svg
          viewBox="0 0 240 240"
          aria-hidden="true"
          className="text-primary w-full max-w-[15rem]"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
        >
          {/* O aparelho gira; parado, já está deitado. */}
          <g className="rotate-hint-phone">
            <rect
              x="60"
              y="10"
              width="120"
              height="220"
              rx="18"
              strokeWidth="3"
            />
            <path d="M108 20h24" strokeWidth="3" />
          </g>
          {/* Em pé: mandala em cima, texto embaixo. */}
          <g className="rotate-hint-upright" strokeWidth="3">
            <circle cx="120" cy="72" r="34" />
            <circle cx="120" cy="72" r="18" />
            <path
              d="M80 132h80M80 150h80M80 168h66M80 186h74"
              className="text-muted-foreground"
              stroke="currentColor"
            />
          </g>
          {/* Deitado: mandala à esquerda, texto à direita. */}
          <g className="rotate-hint-sideways" strokeWidth="3">
            <circle cx="66" cy="120" r="34" />
            <circle cx="66" cy="120" r="18" />
            <path
              d="M116 94h94M116 112h94M116 130h76M116 148h86"
              className="text-muted-foreground"
              stroke="currentColor"
            />
          </g>
          {/* Seta que indica o sentido do giro. */}
          <path d="M226 52a52 52 0 0 0-30-34M196 18l14-2M196 18l6 13" />
        </svg>
        <h2 id="girar-titulo" className="font-heading text-3xl font-semibold">
          Vire o celular de lado
        </h2>
        <p id="girar-texto" className="max-w-xs text-lg leading-relaxed">
          A mandala fica ao lado do texto e acompanha a sua leitura.
        </p>
        <p className="text-muted-foreground max-w-xs text-sm">
          Se a tela não girar, ligue a rotação automática do celular.
        </p>
        <button
          type="button"
          autoFocus
          className={buttonVariants({ size: "lg", className: "h-11 px-8" })}
        >
          Entendi
        </button>
      </div>
    </dialog>
  );
}
