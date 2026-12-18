import { SkyArt } from "@/components/site/sky-art";
import { computeSkyTimelapse } from "@/lib/astro";
import { SIGN_SLUGS } from "@/lib/chart-wheel/svg";

/**
 * Cenário atrás da abertura da home (novo visual): céu da noite em degradê,
 * nuvens de cor de supernova e duas constelações. Sem imagens (sem mar,
 * folhagem nem embarcações, pedido do dono). A constelação do Sol de hoje vem do
 * mesmo cálculo da roda (servidor); a outra é o Cruzeiro do Sul. Nenhuma fica
 * sob ou atrás da roda (pedido do dono, 2026-12-20). É enfeite (`aria-hidden`),
 * sem JavaScript. O texto fica sobre um véu escuro para manter o contraste AA.
 * Só aparece no tema escuro.
 */
export function HeroScene() {
  const sun = computeSkyTimelapse().chart.planets.find((p) => p.id === "sun");
  const sunSlug =
    SIGN_SLUGS[
      sun ? Math.floor((((sun.longitude % 360) + 360) % 360) / 30) : 8
    ];

  return (
    <div
      aria-hidden="true"
      className="kv-scene pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden bg-[#0b0f2e] dark:block"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_68%_38%,#1b2368_0,#121846_45%,#0b0f2e_100%)]" />
      {/* Nuvens de supernova: cor bem suave, só longe da roda. */}
      <div className="absolute -top-[10%] -left-[8%] h-[70%] w-[55%] bg-[radial-gradient(ellipse_at_center,rgb(214_92_140/0.3)_0,rgb(130_70_220/0.16)_45%,transparent_72%)]" />
      <div className="absolute -bottom-[14%] left-[6%] h-[60%] w-[46%] bg-[radial-gradient(ellipse_at_center,rgb(62_196_201/0.22)_0,rgb(70_110_230/0.12)_50%,transparent_72%)]" />
      {/* Véu: o texto fica sobre a parte mais escura. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_15_46/0.74)_0,rgb(11_15_46/0.5)_50%,rgb(11_15_46/0.1)_100%)] md:bg-[linear-gradient(90deg,rgb(11_15_46/0.84)_0,rgb(11_15_46/0.62)_32%,rgb(11_15_46/0.12)_60%,transparent_80%)]" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#0e1230]" />
      {/* Constelações (isolado: pintam acima dos degradês e abaixo do texto). */}
      <div className="absolute inset-0 isolate">
        <SkyArt
          slug={sunSlug}
          variant="linhas"
          className="absolute top-[6%] -left-[6%] size-[min(48vw,460px)]"
        />
        <SkyArt
          slug="cruzeiro-do-sul"
          variant="abstrata"
          className="absolute -bottom-[10%] left-[22%] size-[min(30vw,300px)]"
        />
        {/* Ao lado direito da roda, no espaço que sobra fora da coluna (só telas largas). */}
        <SkyArt
          slug="orion"
          variant="linhas"
          className="absolute top-[14%] right-0 hidden size-[clamp(100px,calc((100vw-72rem)/2+1rem),300px)] xl:block"
        />
      </div>
    </div>
  );
}
