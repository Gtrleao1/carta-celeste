"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";

/**
 * Mandala ampliada com as tabelas ao lado. Usa o `<dialog>` do navegador, que
 * já prende o foco, fecha com Esc e devolve o foco a quem abriu. O conteúdo só
 * é montado enquanto está aberto.
 */
export function WheelDialog({
  open,
  onClose,
  onSeeTables,
  wheel,
  tables,
}: {
  open: boolean;
  onClose: () => void;
  /** Fecha e leva até as tabelas completas, no fim da página. */
  onSeeTables: () => void;
  wheel: ReactNode;
  tables: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="mandala-titulo"
      // O aviso de fechamento do navegador chega um instante depois: se a
      // janela já foi reaberta, ele é antigo e não pode fechá-la de novo.
      onClose={(e) => {
        if (!e.currentTarget.open) onClose();
      }}
      // Clique fora da caixa (no fundo escurecido) também fecha.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="no-print mandala-dialog bg-background text-foreground border-border m-auto h-dvh max-h-dvh w-full max-w-none overscroll-contain p-0 backdrop:bg-black/70 lg:h-fit lg:max-h-[92dvh] lg:w-[min(72rem,94vw)] lg:rounded-2xl lg:border"
    >
      {open && (
        <div>
          <div className="bg-background border-border/60 deitado:py-2 sticky top-0 z-10 flex items-center justify-between gap-3 border-b px-4 py-3 lg:px-6">
            <h2
              id="mandala-titulo"
              className="font-heading text-2xl font-semibold"
            >
              Sua mandala
            </h2>
            <button
              type="button"
              onClick={onClose}
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "h-11 gap-2 lg:h-9",
              })}
            >
              <X aria-hidden="true" />
              Fechar
            </button>
          </div>
          <div className="deitado:grid-cols-2 deitado:gap-4 grid gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-8 lg:p-6">
            {/* Lado a lado, a roda acompanha a rolagem das tabelas. */}
            <div className="deitado:sticky deitado:top-[4.5rem] deitado:max-w-[min(100%,calc(100dvh-6rem))] deitado:self-start mx-auto w-full max-w-[34rem] lg:sticky lg:top-20 lg:max-w-[min(100%,calc(92dvh-7rem))] lg:self-start">
              {wheel}
            </div>
            <div className="grid min-w-0 content-start gap-6">
              {tables}
              <button
                type="button"
                onClick={onSeeTables}
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-11 w-full whitespace-normal lg:h-9",
                })}
              >
                Ver todas as tabelas, com aspectos e elementos
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
