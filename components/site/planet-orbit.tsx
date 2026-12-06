import type { CSSProperties } from "react";

import { PlanetOrbitMotion } from "@/components/site/planet-orbit-motion";
import { polar, wheelAngle } from "@/lib/chart-wheel/geometry";
import { PLANET_GLYPHS, SIGN_GLYPHS } from "@/lib/chart-wheel/svg";

const ORBIT_ID = "orbita-planetas";

type Planet = {
  id: string;
  name: string;
  text: string;
  /** Cor da esfera (decorativa: o nome e a frase dizem tudo). */
  color: string;
  /** Diâmetro, em px, no desenho grande. */
  size: number;
  ring?: boolean;
  glow?: boolean;
};

/** Os dez planetas do mapa, no sentido horário a partir do topo. */
const PLANETS: Planet[] = [
  {
    id: "sun",
    name: "Sol",
    text: "quem você é",
    color: "#e8a13c",
    size: 68,
    glow: true,
  },
  { id: "moon", name: "Lua", text: "o que sente", color: "#c9cbe0", size: 46 },
  {
    id: "mercury",
    name: "Mercúrio",
    text: "como pensa",
    color: "#a7a1c9",
    size: 38,
  },
  { id: "venus", name: "Vênus", text: "como ama", color: "#d98f7a", size: 50 },
  { id: "mars", name: "Marte", text: "como age", color: "#d8604c", size: 42 },
  {
    id: "jupiter",
    name: "Júpiter",
    text: "onde cresce",
    color: "#c79a6b",
    size: 66,
  },
  {
    id: "saturn",
    name: "Saturno",
    text: "o que amadurece",
    color: "#d4b06a",
    size: 54,
    ring: true,
  },
  {
    id: "uranus",
    name: "Urano",
    text: "sua liberdade",
    color: "#6fc4cf",
    size: 48,
    ring: true,
  },
  {
    id: "neptune",
    name: "Netuno",
    text: "seus sonhos",
    color: "#6f95e0",
    size: 46,
  },
  {
    id: "pluto",
    name: "Plutão",
    text: "o que renasce",
    color: "#9a78c8",
    size: 36,
  },
];

/** Ponto de uma elipse centrada na caixa, em porcentagem; 0 fica no topo. */
function at(index: number, rx: number, ry: number) {
  const a = ((index * 360) / PLANETS.length - 90) * (Math.PI / 180);
  return {
    x: `${(50 + rx * Math.cos(a)).toFixed(2)}%`,
    y: `${(50 + ry * Math.sin(a)).toFixed(2)}%`,
  };
}

const sphere = (p: Planet): CSSProperties => ({
  background: `radial-gradient(circle at 32% 28%, color-mix(in srgb, ${p.color} 50%, white), ${p.color} 52%, color-mix(in srgb, ${p.color} 52%, black))`,
  boxShadow: p.glow
    ? `0 0 44px 8px color-mix(in srgb, ${p.color} 45%, transparent)`
    : undefined,
});

const ELEMENT_FILL = ["fill-fire", "fill-earth", "fill-air", "fill-water"];

/** Mandala decorativa do centro: anéis, doze divisões e os signos. */
function CenterWheel() {
  // Mesma convenção das rodas calculadas: 0° de Áries à esquerda (onde fica o
  // Ascendente, início da casa 1) e os signos avançando no sentido anti-horário.
  const point = (r: number, longitude: number) => {
    const p = polar(100, 100, r, wheelAngle(longitude, null));
    return [Number(p.x.toFixed(2)), Number(p.y.toFixed(2))];
  };
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="h-full w-full">
      <g fill="none" className="stroke-primary" strokeWidth="1">
        <circle cx="100" cy="100" r="98" strokeOpacity="0.7" />
        <circle cx="100" cy="100" r="74" strokeOpacity="0.45" />
        <circle cx="100" cy="100" r="34" strokeOpacity="0.45" />
        {Array.from({ length: 12 }, (_, i) => {
          const [x1, y1] = point(34, i * 30);
          const [x2, y2] = point(98, i * 30);
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity="0.3" />
          );
        })}
      </g>
      {SIGN_GLYPHS.map((glyph, i) => {
        const [x, y] = point(86, i * 30 + 15);
        return (
          <text
            key={glyph}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="15"
            className={`font-symbols ${ELEMENT_FILL[i % 4]}`}
          >
            {glyph}
          </text>
        );
      })}
    </svg>
  );
}

/**
 * "O que cada planeta revela": os dez planetas em órbita ao redor da mandala,
 * desenhados no código, com a identidade do site. Em telas grandes, cada
 * planeta fica na órbita e a frase dele logo para dentro; em telas menores,
 * vira uma lista. É uma lista só (leitores de tela leem uma vez).
 */
export function PlanetOrbit() {
  return (
    <section
      aria-labelledby="titulo-planetas"
      className="mx-auto w-full max-w-6xl px-4 pt-10 pb-2"
    >
      <h2 id="titulo-planetas" className="sr-only">
        O que cada planeta revela
      </h2>
      <div
        id={ORBIT_ID}
        className="relative mx-auto w-full max-w-4xl lg:aspect-[900/620]"
      >
        {/* Órbitas e mandala: só no desenho grande. */}
        <div aria-hidden="true" className="hidden lg:block">
          <svg
            viewBox="0 0 900 620"
            className="stroke-primary absolute inset-0 h-full w-full"
            fill="none"
          >
            <ellipse cx="450" cy="310" rx="396" ry="260" strokeOpacity="0.35" />
            <ellipse cx="450" cy="310" rx="368" ry="238" strokeOpacity="0.16" />
            <ellipse cx="450" cy="310" rx="340" ry="216" strokeOpacity="0.08" />
          </svg>
          <div className="absolute top-1/2 left-1/2 w-[21%] -translate-x-1/2 -translate-y-1/2">
            <CenterWheel />
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:block">
          {PLANETS.map((p, i) => {
            const orbit = at(i, 44, 42);
            const label = at(i, 27.5, 27);
            return (
              <li
                key={p.id}
                className="flex items-center gap-3 lg:static"
                style={
                  {
                    "--px": orbit.x,
                    "--py": orbit.y,
                    "--lx": label.x,
                    "--ly": label.y,
                    "--size": `${p.size}px`,
                  } as CSSProperties
                }
              >
                <span
                  aria-hidden="true"
                  className="grid w-11 shrink-0 place-items-center lg:absolute lg:top-[var(--py)] lg:left-[var(--px)] lg:w-[var(--size)] lg:-translate-x-1/2 lg:-translate-y-1/2"
                >
                  {/* O balanço mexe só neste elemento. */}
                  <span
                    data-orbit-planet=""
                    className="relative grid aspect-square w-10 place-items-center rounded-full lg:w-full"
                    style={sphere(p)}
                  >
                    {p.ring && (
                      <span
                        className="absolute top-1/2 left-1/2 h-[28%] w-[150%] -translate-x-1/2 -translate-y-1/2 -rotate-[14deg] rounded-[50%] border-[1.5px]"
                        style={{
                          borderColor: `color-mix(in srgb, ${p.color} 75%, transparent)`,
                        }}
                      />
                    )}
                    {/* Texto escuro sobre a esfera clara; U+FE0E: nunca emoji. */}
                    <span className="font-symbols relative text-lg leading-none text-[#151936] lg:text-xl">
                      {`${PLANET_GLYPHS[p.id]}︎`}
                    </span>
                  </span>
                </span>
                <span className="min-w-0 lg:absolute lg:top-[var(--ly)] lg:left-[var(--lx)] lg:w-40 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:text-center">
                  <span className="text-primary font-heading block text-xl leading-tight font-semibold">
                    {p.name}
                  </span>
                  <span className="block text-sm leading-snug">{p.text}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <PlanetOrbitMotion targetId={ORBIT_ID} />
    </section>
  );
}
