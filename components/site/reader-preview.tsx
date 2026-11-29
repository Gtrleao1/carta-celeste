"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { applyFocus } from "@/lib/reader/apply-focus";
import type { Focus } from "@/lib/reader/focus";

export type PreviewStep = {
  key: string;
  /** Nome do capítulo, como no menu do leitor. */
  title: string;
  focus: Focus;
  /** Começo do texto do capítulo, já desenhado no servidor. */
  body: ReactNode;
};

const STEP_MS = 4200;

/**
 * Prévia animada do leitor do mapa, para a home, com a mesma estrutura do
 * leitor real: capítulos à esquerda, a mandala no meio e o texto à direita.
 * Passa de capítulo em capítulo sozinha: a mandala acende o que o capítulo
 * trata e o texto muda junto. Só liga e desliga `data-on` em elementos já
 * desenhados (as posições nunca mudam) e não chama servidor nem IA. Pausa fora
 * da tela e com a aba oculta; com "reduzir movimento" fica parada e a pessoa
 * escolhe o capítulo. No celular os capítulos ficam em uma faixa com uma seta
 * de cada lado, e o capítulo atual é trazido para o meio da faixa.
 */
export function ReaderPreview({
  steps,
  wheel,
}: {
  steps: PreviewStep[];
  /** A roda (SVG) desenhada no servidor, com `interactive`. */
  wheel: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLOListElement>(null);
  const step = steps[index];

  // Rola só a faixa dos capítulos (nunca a página). No computador não há o que rolar.
  useEffect(() => {
    const strip = stripRef.current;
    const item = strip?.children[index] as HTMLElement | undefined;
    if (!strip || !item) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({
      left: item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2,
      behavior: still ? "auto" : "smooth",
    });
  }, [index]);

  // Escolha da pessoa: para a passagem automática. As setas dão a volta.
  const choose = (i: number) => {
    setAuto(false);
    setIndex((i + steps.length) % steps.length);
  };

  useEffect(() => {
    if (wheelRef.current) applyFocus(wheelRef.current, step.focus);
  }, [step]);

  useEffect(() => {
    if (!auto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let inView = false;
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
      },
      { threshold: 0.4 },
    );
    if (rootRef.current) io.observe(rootRef.current);
    const timer = window.setInterval(() => {
      if (inView && !document.hidden) {
        setIndex((i) => (i + 1) % steps.length);
      }
    }, STEP_MS);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
    };
  }, [auto, steps.length]);

  return (
    <div
      ref={rootRef}
      className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[13rem_minmax(0,19rem)_minmax(0,1fr)] lg:items-start lg:gap-8"
    >
      {/* Capítulos */}
      <nav
        aria-label="Capítulos do mapa de exemplo"
        className="flex min-w-0 items-center gap-1 lg:block"
      >
        <Arrow label="Capítulo anterior" onClick={() => choose(index - 1)}>
          <ChevronLeft aria-hidden="true" className="size-5" />
        </Arrow>
        <ol
          ref={stripRef}
          className="relative flex min-w-0 flex-1 [scrollbar-width:none] gap-2 overflow-x-auto p-1 lg:grid lg:gap-0.5 lg:overflow-visible lg:p-0 [&::-webkit-scrollbar]:hidden"
        >
          {steps.map((s, i) => (
            <li key={s.key} className="shrink-0 lg:shrink">
              <button
                type="button"
                onClick={() => choose(i)}
                aria-current={i === index ? "true" : undefined}
                className={
                  "focus-visible:ring-ring/60 flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm outline-none focus-visible:ring-3 lg:border-transparent " +
                  (i === index
                    ? "border-primary bg-card text-foreground font-medium"
                    : "border-border text-muted-foreground hover:text-foreground hover:bg-muted/50")
                }
              >
                <span
                  aria-hidden="true"
                  className="text-primary w-3 shrink-0 text-xs"
                >
                  {i === index ? "●" : ""}
                </span>
                <span>{s.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <Arrow label="Próximo capítulo" onClick={() => choose(index + 1)}>
          <ChevronRight aria-hidden="true" className="size-5" />
        </Arrow>
      </nav>

      {/* Mandala */}
      <div className="grid justify-items-center gap-2">
        <div ref={wheelRef} className="w-full max-w-[19rem]">
          {wheel}
        </div>
        <p
          aria-live="polite"
          className="text-muted-foreground min-h-12 text-center text-sm"
        >
          <span className="text-foreground font-medium">Em foco: </span>
          {step.focus.label}
        </p>
      </div>

      {/* Texto do capítulo (muda junto com a mandala) */}
      <article className="min-w-0">
        {steps.map((s, i) => (
          <section
            key={s.key}
            aria-labelledby={`previa-${s.key}`}
            className={i === index ? "preview-fade grid gap-3" : "hidden"}
          >
            <h3
              id={`previa-${s.key}`}
              className="font-heading text-2xl font-semibold"
            >
              {s.title}
            </h3>
            <div className="relative max-h-[22rem] overflow-hidden text-lg leading-relaxed">
              {s.body}
              <div
                aria-hidden="true"
                className="from-background pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t to-transparent"
              />
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}

/** Seta em latão ao lado da faixa de capítulos (só no celular e tablet). */
function Arrow({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="border-primary text-primary hover:bg-card focus-visible:ring-ring/60 grid size-10 shrink-0 place-items-center rounded-full border outline-none focus-visible:ring-3 lg:hidden"
    >
      {children}
    </button>
  );
}
