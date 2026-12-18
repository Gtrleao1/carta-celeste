import { ChartWheel } from "@/components/chart/chart-wheel";
import { SkyMotion } from "@/components/chart/sky-motion";
import { computeSkyTimelapse } from "@/lib/astro";
import { SKY_ASPECT_RADIUS } from "@/lib/chart-wheel/svg";

const WHEEL_ID = "sky-wheel";

/** "Júpiter e Urano retrógrados" (só os planetas; o Nodo não é planeta). */
function retrogradeText(names: string[]) {
  if (names.length === 0) return "";
  const list =
    names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
  return ` · ${list} ${names.length === 1 ? "retrógrado" : "retrógrados"}`;
}

/**
 * Roda da home: o céu de hoje com leve movimento. O servidor calcula tudo
 * (`computeSkyTimelapse`) e desenha o SVG como texto, como em qualquer roda do
 * site; o navegador só anima (`SkyMotion`) e, sem JavaScript ou com
 * "reduzir movimento", mostra a roda parada.
 */
export function SkyWheel() {
  const sky = computeSkyTimelapse();
  const asc = sky.chart.ascendant?.longitude ?? null;
  const sun = sky.chart.planets.find((p) => p.id === "sun");
  const moon = sky.chart.planets.find((p) => p.id === "moon");
  const retro = sky.chart.planets
    .filter((p) => p.retrograde && p.id !== "north_node")
    .map((p) => p.name);

  return (
    <figure className="grid gap-3">
      <div id={WHEEL_ID}>
        <ChartWheel
          chart={sky.chart}
          animated
          sky
          idPrefix="sky-wheel"
          title="O céu de hoje"
        />
      </div>
      <SkyMotion
        targetId={WHEEL_ID}
        frames={sky.frames}
        highlights={sky.highlights}
        stepDays={sky.stepDays}
        ascendant={asc}
        aspectRadius={SKY_ASPECT_RADIUS}
      />
      <figcaption className="kv-frame bg-card/80 text-foreground mx-auto max-w-[26rem] rounded-[10px] px-4 py-2.5 text-center text-sm text-balance">
        Céu de hoje:{sun && ` Sol em ${sun.sign}`}
        {moon && ` · Lua em ${moon.sign}`}
        {retrogradeText(retro)}
      </figcaption>
    </figure>
  );
}
