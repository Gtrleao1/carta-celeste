import type { CSSProperties } from "react";

import { PlanetOrbitMotion } from "@/components/site/planet-orbit-motion";
import { polar, wheelAngle } from "@/lib/chart-wheel/geometry";
import {
  SIGN_SLUGS,
  SKY_ELEMENT_COLORS,
  skyBandGradient,
} from "@/lib/chart-wheel/svg";

const ORBIT_ID = "orbita-planetas";

type Planet = {
  id: string;
  name: string;
  text: string;
  /** Arquivo da ilustração em /kv/roda/pg-<arte>.webp. */
  art: string;
  /** Largura ÷ altura da ilustração (evita salto de layout). */
  ratio: number;
  /** Largura, em px, no desenho grande. */
  size: number;
  /** Cor do brilho (só o Sol). */
  glow?: string;
};

/** Os dez planetas do mapa, no sentido horário a partir do topo. */
const PLANETS: Planet[] = [
  {
    id: "sun",
    name: "Sol",
    text: "quem você é",
    art: "sol",
    ratio: 0.99,
    size: 96,
    glow: "#e8a13c",
  },
  {
    id: "moon",
    name: "Lua",
    text: "o que sente",
    art: "lua",
    ratio: 0.81,
    size: 58,
  },
  {
    id: "mercury",
    name: "Mercúrio",
    text: "como pensa",
    art: "mercurio",
    ratio: 1.82,
    size: 78,
  },
  {
    id: "venus",
    name: "Vênus",
    text: "como ama",
    art: "venus",
    ratio: 1.23,
    size: 66,
  },
  {
    id: "mars",
    name: "Marte",
    text: "como age",
    art: "marte",
    ratio: 1.17,
    size: 58,
  },
  {
    id: "jupiter",
    name: "Júpiter",
    text: "onde cresce",
    art: "jupiter",
    ratio: 1.25,
    size: 92,
  },
  {
    id: "saturn",
    name: "Saturno",
    text: "o que amadurece",
    art: "saturno",
    ratio: 1.89,
    size: 96,
  },
  {
    id: "uranus",
    name: "Urano",
    text: "sua liberdade",
    art: "urano",
    ratio: 0.63,
    size: 60,
  },
  {
    id: "neptune",
    name: "Netuno",
    text: "seus sonhos",
    art: "netuno",
    ratio: 0.98,
    size: 52,
  },
  {
    id: "pluto",
    name: "Plutão",
    text: "o que renasce",
    art: "plutao",
    ratio: 1.5,
    size: 62,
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

/**
 * Mandala decorativa do centro (novo visual): anel com os doze medalhões dos
 * signos sobre faixas de elemento e a caravela no meio. Mesma convenção das
 * rodas calculadas: Áries à esquerda e os signos no sentido anti-horário. As
 * imagens são as mesmas da roda da abertura (já em cache).
 */
function CenterWheel() {
  const point = (r: number, longitude: number) => {
    const p = polar(100, 100, r, wheelAngle(longitude, null));
    return [Number(p.x.toFixed(2)), Number(p.y.toFixed(2))];
  };
  const band = (i: number) => {
    const [x0, y0] = point(98, i * 30);
    const [x1, y1] = point(98, i * 30 + 30);
    const [x2, y2] = point(70, i * 30 + 30);
    const [x3, y3] = point(70, i * 30);
    return `M${x0} ${y0}A98 98 0 0 0 ${x1} ${y1}L${x2} ${y2}A70 70 0 0 1 ${x3} ${y3}Z`;
  };
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="h-full w-full">
      <defs
        dangerouslySetInnerHTML={{
          __html: SKY_ELEMENT_COLORS.map((c, k) =>
            skyBandGradient(`orbita-el${k}`, c, 100, 98, 70 / 98),
          ).join(""),
        }}
      />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={band(i)}
          fill={`url(#orbita-el${i % 4})`}
          className="stroke-primary/40"
          strokeWidth="0.6"
        />
      ))}
      <circle
        cx="100"
        cy="100"
        r="70"
        className="fill-background stroke-primary"
        strokeWidth="1.2"
      />
      <circle
        cx="100"
        cy="100"
        r="98"
        fill="none"
        className="stroke-primary"
        strokeWidth="1.4"
      />
      {SIGN_SLUGS.map((slug, i) => {
        const [x, y] = point(84, i * 30 + 15);
        return (
          <image
            key={slug}
            href={`/kv/roda/${slug}.webp`}
            x={x - 11}
            y={y - 11}
            width="22"
            height="22"
          />
        );
      })}
      <image
        href="/kv/web/caravela.webp"
        x="64"
        y="72"
        width="72"
        height="55"
      />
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
    <section aria-labelledby="titulo-planetas" className="pt-8 pb-2">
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
          <div className="absolute top-1/2 left-1/2 w-[31%] -translate-x-1/2 -translate-y-1/2">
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
                    className="relative grid w-full place-items-center"
                    style={
                      p.glow
                        ? {
                            borderRadius: "50%",
                            boxShadow: `0 0 44px 8px color-mix(in srgb, ${p.glow} 40%, transparent)`,
                          }
                        : undefined
                    }
                  >
                    {/* Ilustração pintada do kit; decorativa (o nome está ao lado). */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/kv/roda/pg-${p.art}.webp`}
                      alt=""
                      width={Math.round(200 * Math.min(1, p.ratio))}
                      height={Math.round(200 / Math.max(1, p.ratio))}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full"
                    />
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
