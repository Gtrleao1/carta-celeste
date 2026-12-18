import type { ChartData } from "@/lib/astro";
import { SIGNS } from "@/lib/astro";

import { polar, spreadAngles, wheelAngle } from "./geometry";

/**
 * Gera o SVG da roda do mapa como texto.
 *
 * É texto (e não JSX) de propósito: um SVG com centenas de elementos, como
 * árvore do React, vai inteiro no payload da página e precisa ser hidratado no
 * navegador, o que pesa no carregamento. Como texto, entra num único
 * `dangerouslySetInnerHTML` que o React não percorre.
 *
 * Segurança: tudo o que entra no SVG vem do cálculo (números) ou de constantes
 * (nomes de signos e planetas); o título é escapado. Nenhuma entrada de
 * usuário chega aqui sem passar por `esc`.
 */

/** Símbolos astrológicos; U+FE0E força a versão de texto (não emoji). */
const TEXT = "︎";
export const SIGN_GLYPHS = [
  "♈",
  "♉",
  "♊",
  "♋",
  "♌",
  "♍",
  "♎",
  "♏",
  "♐",
  "♑",
  "♒",
  "♓",
].map((g) => g + TEXT);
export const PLANET_GLYPHS: Record<string, string> = {
  sun: "☉",
  moon: "☽",
  mercury: "☿",
  venus: "♀",
  mars: "♂",
  jupiter: "♃",
  saturn: "♄",
  uranus: "♅",
  neptune: "♆",
  pluto: "♇",
  north_node: "☊",
};

// Cores por elemento (Fogo, Terra, Ar, Água), repetidas de Áries a Peixes.
const SECTOR_FILL = [
  "fill-fire/20",
  "fill-earth/20",
  "fill-air/20",
  "fill-water/20",
];
/**
 * Cores das faixas dos signos na roda do céu (decisão do dono, 2026-12-19):
 * fogo vinho, terra verde musgo, ar azul claro, água azul marinho. Sempre com
 * transparência e degradê (mais claro por dentro), nunca chapadas. Ordem dos
 * signos: fogo, terra, ar, água, repetida.
 */
export const SKY_ELEMENT_COLORS = ["#8c1d3c", "#4d6a35", "#4f9be0", "#16346a"];
/**
 * Centro da roda do céu (decisão do dono, 2026-12-19): disco liso em azul-noite
 * com um brilho suave no meio e poucas estrelas apagadas, para as linhas dos
 * aspectos serem o que se lê (a foto do céu poluía a vista).
 */
export const SKY_CORE_GRADIENT = (id: string) =>
  `<radialGradient id="${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#242a63"/><stop offset="0.55" stop-color="#141a47"/><stop offset="1" stop-color="#0b0f2e"/></radialGradient>`;
const SKY_CORE_STARS = Array.from({ length: 18 }, (_, k) => {
  // Pontos fixos (ângulo áureo): nada aleatório, o desenho é sempre o mesmo.
  const r = 18 + ((k * 37) % 100);
  const a = k * 137.508 * (Math.PI / 180);
  return `<circle cx="${(300 + r * Math.cos(a)).toFixed(1)}" cy="${(300 + r * Math.sin(a)).toFixed(1)}" r="${k % 3 === 0 ? 1.1 : 0.7}" class="fill-foreground" fill-opacity="${k % 3 === 0 ? 0.45 : 0.28}"/>`;
}).join("");
/** Degradê radial de uma faixa; `inner` é a fração do raio onde a faixa começa. */
export const skyBandGradient = (
  id: string,
  color: string,
  center: number,
  radius: number,
  inner: number,
) =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${center}" cy="${center}" r="${radius}"><stop offset="${inner}" stop-color="${color}" stop-opacity="0.3"/><stop offset="1" stop-color="${color}" stop-opacity="0.62"/></radialGradient>`;
const SIGN_TEXT = ["fill-fire", "fill-earth", "fill-air", "fill-water"];

/** Medalhões pintados dos signos (novo visual), usados só na roda da home. */
export const SIGN_SLUGS = [
  "aries",
  "touro",
  "gemeos",
  "cancer",
  "leao",
  "virgem",
  "libra",
  "escorpiao",
  "sagitario",
  "capricornio",
  "aquario",
  "peixes",
];
/** Raio do disco do centro (céu pintado) e dos discos dos planetas, no modo céu. */
export const SKY_ASPECT_RADIUS = 128;

// Raios (viewBox centrado em 300,300).
const C = 300;
const R_OUT = 285;
/** Planetas pintados do kit (cópias leves em public/kv/roda) e a cor de fundo de cada disco. */
const SKY_PLANET_ART: Record<string, { slug: string; color: string }> = {
  sun: { slug: "sol", color: "#d9b26a" },
  moon: { slug: "lua", color: "#9aa4c8" },
  mercury: { slug: "mercurio", color: "#7f9aa6" },
  venus: { slug: "venus", color: "#d98fa8" },
  mars: { slug: "marte", color: "#c4513a" },
  jupiter: { slug: "jupiter", color: "#cf8a4e" },
  saturn: { slug: "saturno", color: "#a8924f" },
  uranus: { slug: "urano", color: "#45b4c4" },
  neptune: { slug: "netuno", color: "#4a6fd0" },
  pluto: { slug: "plutao", color: "#8c6a8a" },
};
/** Abreviação de cada signo, na roda do céu (o símbolo sozinho é difícil de reconhecer). */
const SIGN_ABBR = [
  "ARI",
  "TOU",
  "GEM",
  "CAN",
  "LEÃ",
  "VIR",
  "LIB",
  "ESC",
  "SAG",
  "CAP",
  "AQU",
  "PEI",
];
const R_SIGN_IN = 240;
const R_GLYPH = 206;
const R_DEGREE = 180;
const R_HOUSE = 160;
const R_HOUSE_NUM = 146;
const R_ASPECT = SKY_ASPECT_RADIUS;
const MIN_GAP = 9; // afastamento mínimo entre planetas, em graus

const f = (n: number) => Number(n.toFixed(2));
const pt = (r: number, a: number) => {
  const p = polar(C, C, r, a);
  return `${f(p.x)} ${f(p.y)}`;
};

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Setor de um signo: do raio externo ao interno, de a0 a a1 (anti-horário). */
function sectorPath(a0: number, a1: number) {
  return [
    `M ${pt(R_OUT, a0)}`,
    `A ${R_OUT} ${R_OUT} 0 0 0 ${pt(R_OUT, a1)}`,
    `L ${pt(R_SIGN_IN, a1)}`,
    `A ${R_SIGN_IN} ${R_SIGN_IN} 0 0 1 ${pt(R_SIGN_IN, a0)}`,
    "Z",
  ].join(" ");
}

/** Fatia de anel entre dois raios, de a0 a a1 (anti-horário). */
function ringPath(rOuter: number, rInner: number, a0: number, a1: number) {
  const large = (((a1 - a0) % 360) + 360) % 360 > 180 ? 1 : 0;
  return [
    `M ${pt(rOuter, a0)}`,
    `A ${rOuter} ${rOuter} 0 ${large} 0 ${pt(rOuter, a1)}`,
    `L ${pt(rInner, a1)}`,
    `A ${rInner} ${rInner} 0 ${large} 1 ${pt(rInner, a0)}`,
    "Z",
  ].join(" ");
}

/** Descrição em texto do mapa, para leitores de tela. */
export function describeChart(chart: ChartData) {
  const parts: string[] = [];
  if (chart.ascendant) parts.push(`Ascendente em ${chart.ascendant.sign}`);
  if (chart.midheaven) parts.push(`Meio do Céu em ${chart.midheaven.sign}`);
  for (const p of chart.planets) {
    parts.push(
      `${p.name} em ${p.sign} ${Math.floor(p.degree)}°${
        p.retrograde ? " retrógrado" : ""
      }${p.house ? `, casa ${p.house}` : ""}`,
    );
  }
  return parts.join(". ") + ".";
}

export type WheelOptions = {
  /** Animação de entrada (respeita prefers-reduced-motion). */
  animated?: boolean;
  className?: string;
  title?: string;
  /** Prefixo dos ids de título/descrição; use valores distintos se houver várias rodas na página. */
  idPrefix?: string;
  /**
   * Modo "céu em movimento" (home): os planetas ganham marcadores para o
   * navegador movê-los (`data-planets`, `data-angle`), há camadas de destaque
   * por signo e por casa (`data-hl-sign`, `data-hl-house`) e não há aspectos nem
   * graus, que ficariam desatualizados assim que os planetas andassem.
   *
   * Roupagem do novo visual: medalhões pintados nos signos, céu pintado no
   * centro, planetas em discos e os aspectos (sem os da Lua, que muda de
   * posição demais num dia) como linhas cujas pontas o navegador acompanha
   * (`data-sky-aspect`, `data-sky-dot`): só geometria, nenhuma posição nova.
   */
  sky?: boolean;
  /**
   * Roda do leitor: acrescenta as camadas de destaque de signos e casas
   * (`data-hl-sign`, `data-hl-house`), como no modo céu, mas mantém aspectos,
   * graus e posições. Os elementos têm `data-planet`, `data-aspect`, `data-axis`
   * para o leitor acender (`data-on`) sem mover nada.
   */
  interactive?: boolean;
  /**
   * Roupagem do novo visual (faixas por elemento com degradê, signos com
   * abreviação, planetas pintados em discos, centro liso). Já vale sozinha no
   * modo céu e no `interactive`; passe `true` nas rodas ampliadas do leitor.
   * O PDF não usa: o gerador de PDF não desenha imagens.
   */
  kv?: boolean;
};

const text = (
  x: number,
  y: number,
  size: number,
  cls: string,
  content: string,
  extra = "",
) =>
  `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" font-size="${size}" class="${cls}" aria-hidden="true"${extra}>${content}</text>`;

export function renderChartWheelSvg(
  chart: ChartData,
  {
    animated = false,
    className = "",
    title = "Roda do mapa astral",
    idPrefix = "chart-wheel",
    sky = false,
    interactive = false,
    kv: kvOption = false,
  }: WheelOptions = {},
): string {
  const kv = sky || interactive || kvOption;
  const asc = chart.ascendant?.longitude ?? null;
  const ang = (lon: number) => wheelAngle(lon, asc);
  const delay = (i: number) => `style="--i:${i}"`;

  // Planetas: posição real e posição exibida (afastada para não sobrepor).
  const realAngles = chart.planets.map((p) => ang(p.longitude));
  const shownAngles = spreadAngles(realAngles, MIN_GAP);

  const allAxes =
    chart.ascendant && chart.midheaven
      ? [
          { label: "AC", lon: chart.ascendant.longitude },
          { label: "FC", lon: chart.midheaven.longitude + 180 },
          { label: "DC", lon: chart.ascendant.longitude + 180 },
          { label: "MC", lon: chart.midheaven.longitude },
        ]
      : [];
  // Na roda da home só o eixo do horizonte (AC e DC) aparece.
  const axes = sky
    ? allAxes.filter((a) => a.label === "AC" || a.label === "DC")
    : allAxes;

  // Marcas de grau: 1° (curta), 5° (média) e 10° (longa).
  const ticks = { one: "", five: "", ten: "" };
  for (let d = 0; d < 360; d++) {
    if (d % 30 === 0) continue; // limites de signo já têm linha
    const a = ang(d);
    const len = d % 10 === 0 ? 11 : d % 5 === 0 ? 8 : 4;
    const seg = `M ${pt(R_SIGN_IN, a)} L ${pt(R_SIGN_IN - len, a)} `;
    if (len === 11) ticks.ten += seg;
    else if (len === 8) ticks.five += seg;
    else ticks.one += seg;
  }

  const aspects = chart.aspects.filter((a) => a.type !== "conjunction");
  const planetIndex = new Map(chart.planets.map((p, i) => [p.id, i]));
  const titleId = `${idPrefix}-title`;
  const descId = `${idPrefix}-desc`;

  const out: string[] = [];
  // No modo céu, o que se mexe (aspectos e planetas) vai para um segundo SVG
  // por cima do primeiro: o navegador repinta só essa camada leve a cada
  // quadro, e os anéis, medalhões e o céu do centro (imagens) pintam uma vez.
  const moving: string[] = [];
  const dyn = sky ? moving : out;
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 680 680" role="img" aria-labelledby="${titleId} ${descId}" class="h-auto w-full${
      animated ? " wheel-animated" : ""
    }${className ? ` ${esc(className)}` : ""}" data-testid="chart-wheel">`,
    `<title id="${titleId}">${esc(title)}</title>`,
    `<desc id="${descId}">${esc(describeChart(chart))}</desc>`,
    kv
      ? `<defs>${SKY_ELEMENT_COLORS.map((c, k) =>
          skyBandGradient(`${idPrefix}-el${k}`, c, C, R_OUT, R_SIGN_IN / R_OUT),
        ).join("")}${SKY_CORE_GRADIENT(`${idPrefix}-core`)}</defs>`
      : "",
  );

  // Anel decorativo externo (pontilhado).
  out.push(
    `<g aria-hidden="true"><circle cx="${C}" cy="${C}" r="${R_OUT + 16}" fill="none" class="stroke-primary/50" stroke-width="1" stroke-dasharray="1 9" stroke-linecap="round"/></g>`,
  );

  // Anel do zodíaco: um setor por signo, na cor do elemento.
  out.push(`<g class="wheel-fade" ${delay(0)}>`);
  SIGNS.forEach((sign, i) => {
    const a0 = ang(i * 30);
    const glyph = polar(C, C, kv ? 271 : 263, a0 + 15);
    const abbr = polar(C, C, 251, a0 + 15);
    out.push(
      kv
        ? `<path d="${sectorPath(a0, a0 + 30)}" fill="url(#${idPrefix}-el${i % 4})" class="stroke-border" stroke-width="1"/>`
        : `<path d="${sectorPath(a0, a0 + 30)}" class="${SECTOR_FILL[i % 4]} stroke-border" stroke-width="1"/>`,
      kv
        ? text(
            glyph.x,
            glyph.y,
            21,
            "font-symbols fill-foreground",
            SIGN_GLYPHS[i],
          ) +
            text(
              abbr.x,
              abbr.y,
              10,
              "fill-foreground",
              SIGN_ABBR[i],
              ' font-weight="600" letter-spacing="0.6"',
            )
        : text(
            glyph.x,
            glyph.y,
            22,
            `font-symbols ${SIGN_TEXT[i % 4]}`,
            SIGN_GLYPHS[i],
          ),
    );
  });
  out.push(
    `<circle cx="${C}" cy="${C}" r="${R_SIGN_IN}" fill="none" class="stroke-muted-foreground/60" stroke-width="1"/>`,
    `<path d="${ticks.one}" class="stroke-muted-foreground/60" stroke-width="0.6" fill="none"/>`,
    `<path d="${ticks.five}" class="stroke-muted-foreground/70" stroke-width="0.8" fill="none"/>`,
    `<path d="${ticks.ten}" class="stroke-muted-foreground/80" stroke-width="1" fill="none"/>`,
    `</g>`,
  );

  // Círculos internos
  out.push(
    kv
      ? `<g aria-hidden="true"><circle cx="${C}" cy="${C}" r="${R_HOUSE}" fill="none" class="stroke-primary/40" stroke-width="1"/><circle cx="${C}" cy="${C}" r="${R_ASPECT}" fill="url(#${idPrefix}-core)"/>${SKY_CORE_STARS}<circle cx="${C}" cy="${C}" r="${R_ASPECT}" fill="none" class="stroke-primary" stroke-width="1.8"/></g>`
      : `<g aria-hidden="true"><circle cx="${C}" cy="${C}" r="${R_HOUSE}" fill="none" class="stroke-muted-foreground/50" stroke-width="1"/><circle cx="${C}" cy="${C}" r="${R_ASPECT}" class="fill-card/60 stroke-muted-foreground/40" stroke-width="1"/></g>`,
  );

  // Destaques (modo céu): uma camada apagada por signo e por casa; o navegador
  // só liga as do Sol e da Lua (atributo `data-on`). Opacidade é a única coisa
  // que muda, então cada camada custa quase nada.
  if (sky || interactive) {
    out.push(`<g aria-hidden="true">`);
    SIGNS.forEach((_, i) => {
      const a0 = ang(i * 30);
      out.push(
        `<path data-hl-sign="${i}" d="${sectorPath(a0, a0 + 30)}" class="wheel-hl fill-primary"/>`,
      );
    });
    if (chart.cusps) {
      chart.cusps.forEach((cusp, i) => {
        const next = chart.cusps![(i + 1) % 12].longitude;
        const span = (((next - cusp.longitude) % 360) + 360) % 360;
        const a0 = ang(cusp.longitude);
        out.push(
          `<path data-hl-house="${cusp.house}" d="${ringPath(R_HOUSE, R_ASPECT, a0, a0 + span)}" class="wheel-hl fill-primary"/>`,
        );
      });
    }
    out.push(`</g>`);
  }

  // Cúspides e números das casas (só com hora de nascimento).
  if (chart.cusps) {
    const cusps = chart.cusps;
    out.push(`<g class="wheel-fade" ${delay(2)}>`);
    cusps.forEach((cusp, i) => {
      const a = ang(cusp.longitude);
      const next = cusps[(i + 1) % 12].longitude;
      const span = (((next - cusp.longitude) % 360) + 360) % 360;
      const num = polar(C, C, R_HOUSE_NUM, ang(cusp.longitude + span / 2));
      const inner = polar(C, C, R_HOUSE, a);
      const outer = polar(C, C, R_SIGN_IN, a);
      out.push(
        `<line x1="${f(inner.x)}" y1="${f(inner.y)}" x2="${f(outer.x)}" y2="${f(outer.y)}" class="stroke-muted-foreground/60" stroke-width="1"/>`,
        text(num.x, num.y, 11, "fill-muted-foreground", String(cusp.house)),
      );
    });
    out.push(`</g>`);
  }

  // Eixos AC / MC / DC / FC em latão. Um único grupo animado: cada grupo
  // animado vira uma camada própria, e dezenas delas pesam na pintura.
  if (axes.length) out.push(`<g class="wheel-fade" ${delay(2)}>`);
  for (const { label, lon } of axes) {
    const a = ang(lon);
    const from = polar(C, C, R_HOUSE, a);
    const to = polar(C, C, R_OUT + 8, a);
    const lab = polar(C, C, R_OUT + 24, a);
    out.push(
      `<line data-axis="${label}" x1="${f(from.x)}" y1="${f(from.y)}" x2="${f(to.x)}" y2="${f(to.y)}" class="wheel-item stroke-primary" stroke-width="2" stroke-linecap="round"/>`,
      text(lab.x, lab.y, 14, "fill-primary", label, ' font-weight="700"'),
    );
  }
  if (axes.length) out.push(`</g>`);

  // Aspectos: azul para harmônicos, vermelho para tensos. No modo céu ficam de
  // fora: com os planetas andando, linhas fixas apontariam para o lugar errado.
  dyn.push(`<g aria-hidden="true" class="wheel-fade" ${delay(3)}>`);
  if (sky) {
    // Aspectos (sem a Lua) em só 3 caminhos: harmônicos, tensos e as pontas.
    // O navegador reescreve o `d` de cada um a cada quadro (3 escritas em vez
    // de dezenas de linhas e círculos, que pesavam na pintura e no script).
    const moonId = "moon";
    const used = new Set<number>();
    const harmonic: [number, number][] = [];
    const tense: [number, number][] = [];
    aspects.forEach((asp) => {
      if (asp.planet_a === moonId || asp.planet_b === moonId) return;
      const ia = planetIndex.get(asp.planet_a)!;
      const ib = planetIndex.get(asp.planet_b)!;
      used.add(ia);
      used.add(ib);
      (asp.tone === "harmonic" ? harmonic : tense).push([ia, ib]);
    });
    const at = (i: number) => {
      const p = polar(C, C, R_ASPECT, realAngles[i]);
      return `${f(p.x)} ${f(p.y)}`;
    };
    const lines = (list: [number, number][]) =>
      list.map(([i, j]) => `M ${at(i)} L ${at(j)}`).join(" ");
    const idx = (list: [number, number][]) =>
      list.map(([i, j]) => `${i}-${j}`).join(",");
    dyn.push(
      `<path data-sky-lines="" data-pairs="${idx(harmonic)}" d="${lines(harmonic)}" class="stroke-water" fill="none" stroke-width="1.7" stroke-opacity="0.95" stroke-linecap="round"/>`,
      `<path data-sky-lines="" data-pairs="${idx(tense)}" d="${lines(tense)}" class="stroke-fire" fill="none" stroke-width="1.7" stroke-opacity="0.95" stroke-linecap="round"/>`,
      // Pontas: segmentos de comprimento zero com ponta redonda viram pontos.
      `<path data-sky-dots="${[...used].join(",")}" d="${[...used].map((i) => `M ${at(i)} h0`).join(" ")}" class="stroke-foreground" fill="none" stroke-width="5.2" stroke-linecap="round"/>`,
    );
  }
  (sky ? [] : aspects).forEach((asp) => {
    const a = polar(C, C, R_ASPECT, realAngles[planetIndex.get(asp.planet_a)!]);
    const b = polar(C, C, R_ASPECT, realAngles[planetIndex.get(asp.planet_b)!]);
    dyn.push(
      `<line data-aspect="${asp.planet_a}~${asp.planet_b}" x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(b.x)}" y2="${f(b.y)}" class="wheel-item ${
        asp.tone === "harmonic" ? "stroke-air" : "stroke-fire"
      }" stroke-width="${asp.orb < 2 ? 1.8 : 1.1}" stroke-opacity="${
        asp.orb < 4 ? 0.9 : 0.6
      }" stroke-linecap="round"/>`,
    );
  });
  dyn.push(`</g>`);

  // Planetas: marca na posição real, linha-guia e símbolo afastado.
  // No modo céu há um grupo interno (`data-planets`): o externo carrega a
  // animação de entrada, e o interno agrupa só os planetas que se movem.
  dyn.push(
    `<g class="wheel-fade" ${delay(4)}>`,
    sky ? `<g data-planets="" aria-hidden="true">` : "",
  );
  chart.planets.forEach((planet, i) => {
    const real = realAngles[i];
    const shown = shownAngles[i];
    const glyph = polar(C, C, R_GLYPH, shown);
    const deg = polar(C, C, R_DEGREE, shown);
    const retro = polar(C, C, R_GLYPH + 19, shown);
    // No modo céu a marca é radial no ângulo exibido: o grupo inteiro gira
    // rígido em torno do centro, e o símbolo gira de volta para ficar em pé.
    const from = polar(C, C, R_SIGN_IN - 1, sky ? shown : real);
    const to = polar(C, C, R_GLYPH + 14, shown);
    dyn.push(
      `<g class="wheel-item" data-planet="${planet.id}" data-angle="${f(shown)}">`,
      // Nome ao passar o mouse; o círculo invisível aumenta a área do símbolo.
      `<title>${esc(planet.name)}</title>`,
      kv
        ? `<circle cx="${f(glyph.x)}" cy="${f(glyph.y)}" r="${sky ? 19 : 17}" fill="${SKY_PLANET_ART[planet.id]?.color ?? "#0b0f2e"}" fill-opacity="0.55" class="stroke-primary" stroke-width="1.6"/>`
        : `<circle cx="${f(glyph.x)}" cy="${f(glyph.y)}" r="15" fill="transparent"/>`,
      `<line x1="${f(from.x)}" y1="${f(from.y)}" x2="${f(to.x)}" y2="${f(to.y)}" class="stroke-primary/60" stroke-width="0.8"/>`,
      kv && SKY_PLANET_ART[planet.id]
        ? `<g${sky ? ' data-glyph=""' : ""} x="${f(glyph.x)}" y="${f(glyph.y)}"><image href="/kv/roda/p-${SKY_PLANET_ART[planet.id].slug}.webp" x="${f(glyph.x - (sky ? 17 : 15))}" y="${f(glyph.y - (sky ? 17 : 15))}" width="${sky ? 34 : 30}" height="${sky ? 34 : 30}" preserveAspectRatio="xMidYMid meet"/></g>`
        : text(
            glyph.x,
            glyph.y,
            21,
            "fill-foreground font-symbols",
            PLANET_GLYPHS[planet.id] + TEXT,
            sky ? " data-glyph" : "",
          ),
      sky
        ? ""
        : text(
            deg.x,
            deg.y,
            11,
            "fill-muted-foreground",
            `${Math.floor(planet.degree)}°`,
          ),
      !sky && planet.retrograde
        ? text(retro.x, retro.y, 11, "fill-primary", "℞", ' font-weight="700"')
        : "",
      sky && planet.retrograde
        ? text(
            glyph.x + 13,
            glyph.y + 12,
            11,
            "fill-primary",
            "℞",
            ' font-weight="700" data-glyph',
          )
        : "",
      `</g>`,
    );
  });

  dyn.push(sky ? `</g></g>` : `</g>`);

  // Borda externa
  out.push(
    `<circle cx="${C}" cy="${C}" r="${R_OUT}" fill="none" class="${sky ? "stroke-primary" : "stroke-primary/70"}" stroke-width="${sky ? 2.4 : 1.5}" aria-hidden="true"/>`,
    `</svg>`,
  );

  if (!sky) return out.join("");
  return [
    `<div class="relative">`,
    out.join(""),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 680 680" class="absolute inset-0 h-full w-full" style="will-change:transform" aria-hidden="true" focusable="false" data-wheel-moving="">`,
    moving.join(""),
    `</svg></div>`,
  ].join("");
}
