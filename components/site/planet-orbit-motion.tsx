"use client";

import { useEffect } from "react";

// Um balanço completo leva 7 s e anda poucos pixels: movimento leve.
const PERIOD_MS = 7000;
const AMPLITUDE_PX = 6;
// Quadros por segundo: o suficiente para parecer fluido sem pesar na pintura.
const FRAME_MS = 1000 / 30;

/**
 * Balanço suave dos planetas da órbita. Não desenha nada: só desloca os
 * elementos marcados com `data-orbit-planet`. Roda apenas com a seção visível
 * e a aba ativa, e nunca com `prefers-reduced-motion` (sem animação CSS
 * infinita, que pesa no desempenho).
 */
export function PlanetOrbitMotion({ targetId }: { targetId: string }) {
  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const planets = Array.from(
      root.querySelectorAll<HTMLElement>("[data-orbit-planet]"),
    );

    let raf = 0;
    let lastPaint = 0;
    let visible = false;

    const rest = () => planets.forEach((p) => (p.style.transform = ""));

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - lastPaint < FRAME_MS) return;
      lastPaint = now;
      planets.forEach((p, i) => {
        // Cada planeta começa em um ponto diferente do balanço.
        const phase = (now / PERIOD_MS + i / planets.length) * 2 * Math.PI;
        p.style.transform = `translateY(${(Math.sin(phase) * AMPLITUDE_PX).toFixed(2)}px)`;
      });
    };

    const sync = () => {
      const run = visible && !document.hidden && !reduced.matches;
      if (run && !raf) raf = requestAnimationFrame(tick);
      else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        if (reduced.matches) rest();
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(root);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      if (raf) cancelAnimationFrame(raf);
      rest();
    };
  }, [targetId]);

  return null;
}
