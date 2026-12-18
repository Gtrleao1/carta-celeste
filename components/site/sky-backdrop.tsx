"use client";

import { usePathname } from "next/navigation";

import { SkyArt } from "@/components/site/sky-art";
import { backdropFor } from "@/lib/constellations/pick";

/** Campo de estrelas fixo atrás da página (só a janela é pintada). */
export function SkyStars() {
  return <div aria-hidden="true" className="sky-stars" />;
}

/**
 * Três constelações de fundo, em alturas diferentes e nas laterais (o texto fica
 * no centro). Quais aparecem depende da página (`backdropFor`). Vai dentro de um
 * contêiner `relative isolate overflow-x-clip`.
 */
export function SkyBackdrop() {
  const [high, mid, low] = backdropFor(usePathname());
  return (
    <>
      {/* Nuvens de supernova: cor bem suave (degradê, sem filtro), só no tema escuro. */}
      <div
        aria-hidden="true"
        className="absolute top-[8%] -right-[14%] -z-10 hidden h-[34rem] w-[min(70vw,40rem)] bg-[radial-gradient(ellipse_at_center,rgb(214_92_140/0.2)_0,rgb(130_70_220/0.11)_45%,transparent_72%)] dark:block"
      />
      <div
        aria-hidden="true"
        className="absolute top-[44%] -left-[16%] -z-10 hidden h-[36rem] w-[min(74vw,44rem)] bg-[radial-gradient(ellipse_at_center,rgb(62_196_201/0.17)_0,rgb(70_110_230/0.09)_50%,transparent_72%)] dark:block"
      />
      <div
        aria-hidden="true"
        className="absolute top-[74%] -right-[12%] -z-10 hidden h-[32rem] w-[min(66vw,38rem)] bg-[radial-gradient(ellipse_at_center,rgb(232_150_90/0.16)_0,rgb(214_92_140/0.09)_48%,transparent_72%)] dark:block"
      />
      <SkyArt
        {...high}
        className="absolute top-[14%] -right-[10%] size-[min(58vw,440px)]"
      />
      <SkyArt
        {...mid}
        className="absolute top-[48%] -left-[12%] size-[min(64vw,520px)]"
      />
      <SkyArt
        {...low}
        className="absolute top-[78%] -right-[8%] size-[min(54vw,420px)]"
      />
    </>
  );
}
