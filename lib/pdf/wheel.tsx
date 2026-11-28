/**
 * A roda do mapa dentro do PDF, em vetor. Lê o MESMO SVG do site
 * (`renderChartWheelSvg`), que é gerado só a partir do cálculo, e converte cada
 * elemento para as peças do react-pdf, trocando as classes pelas cores.
 */
import { Circle, G, Line, Path, Svg, Text } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import type { ChartData } from "@/lib/astro";
import { renderChartWheelSvg } from "@/lib/chart-wheel/svg";

import { BODY, SYMBOLS, type Palette } from "./theme";

type Node = {
  tag: string;
  attrs: Record<string, string>;
  children: Node[];
  text: string;
};

/** Leitor do SVG que nós mesmos geramos (sem comentários nem CDATA). */
export function parseSvg(source: string): Node {
  const root: Node = { tag: "root", attrs: {}, children: [], text: "" };
  const stack = [root];
  for (const m of source.matchAll(
    /<(\/?)([a-zA-Z]+)((?:\s+[^\s=/>]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g,
  )) {
    const [, closing, tag, rawAttrs, selfClosing, text] = m;
    const top = stack[stack.length - 1];
    if (text !== undefined) {
      top.text += text;
    } else if (closing) {
      stack.pop();
    } else {
      const attrs: Record<string, string> = {};
      for (const a of rawAttrs.matchAll(/([^\s=]+)(?:="([^"]*)")?/g)) {
        attrs[a[1]] = a[2] ?? "";
      }
      const node: Node = { tag, attrs, children: [], text: "" };
      top.children.push(node);
      if (!selfClosing) stack.push(node);
    }
  }
  return root.children[0];
}

type Paint = {
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeOpacity?: number;
};

const COLOR: Record<string, keyof Palette> = {
  fire: "fire",
  earth: "earth",
  air: "air",
  water: "water",
  primary: "primary",
  foreground: "foreground",
  "muted-foreground": "muted",
  card: "card",
  border: "line",
};

/** `fill-fire/20 stroke-border` -> cores e opacidades. */
export function paintOf(classes: string, palette: Palette): Paint {
  const paint: Paint = {};
  for (const c of classes.split(/\s+/)) {
    const m = /^(fill|stroke)-([a-z-]+)(?:\/(\d+))?$/.exec(c);
    if (!m || !COLOR[m[2]]) continue;
    const kind = m[1] as "fill" | "stroke";
    paint[kind] = palette[COLOR[m[2]]];
    if (m[3]) paint[`${kind}Opacity`] = Number(m[3]) / 100;
  }
  return paint;
}

const num = (v: string | undefined) => (v === undefined ? 0 : Number(v));

/** O Sol não existe na fonte de símbolos: é desenhado (círculo com ponto). */
function sunGlyph(
  x: number,
  y: number,
  size: number,
  color: string,
  key: number,
) {
  return (
    <G key={key}>
      <Circle
        cx={x}
        cy={y}
        r={size * 0.34}
        fill="none"
        stroke={color}
        strokeWidth={size * 0.08}
      />
      <Circle cx={x} cy={y} r={size * 0.08} fill={color} />
    </G>
  );
}

function draw(node: Node, palette: Palette, key: number): ReactNode {
  const { attrs, tag } = node;
  const classes = attrs.class ?? "";
  // Camadas de destaque do leitor ficam fora do papel.
  if (tag === "title" || tag === "desc" || classes.includes("wheel-hl")) {
    return null;
  }
  const paint = paintOf(classes, palette);
  const stroke = {
    stroke: paint.stroke,
    strokeWidth: attrs["stroke-width"] ? num(attrs["stroke-width"]) : 1,
    strokeOpacity: attrs["stroke-opacity"]
      ? num(attrs["stroke-opacity"])
      : paint.strokeOpacity,
    strokeDasharray: attrs["stroke-dasharray"],
    strokeLinecap: attrs["stroke-linecap"] as "round" | undefined,
  };
  const fill = {
    fill: attrs.fill === "none" ? "none" : (paint.fill ?? "none"),
    fillOpacity: paint.fillOpacity,
  };

  switch (tag) {
    case "g":
      return (
        <G key={key}>{node.children.map((c, i) => draw(c, palette, i))}</G>
      );
    case "path":
      return <Path key={key} d={attrs.d || "M 0 0"} {...fill} {...stroke} />;
    case "circle":
      return (
        <Circle
          key={key}
          cx={num(attrs.cx)}
          cy={num(attrs.cy)}
          r={num(attrs.r)}
          {...fill}
          {...stroke}
        />
      );
    case "line":
      return (
        <Line
          key={key}
          x1={num(attrs.x1)}
          y1={num(attrs.y1)}
          x2={num(attrs.x2)}
          y2={num(attrs.y2)}
          {...stroke}
        />
      );
    case "text": {
      const size = num(attrs["font-size"]);
      const x = num(attrs.x);
      const y = num(attrs.y);
      const color = paint.fill ?? palette.foreground;
      const content = node.text.replace(/︎/g, "").trim();
      if (content === "☉") return sunGlyph(x, y, size, color, key);
      const symbol = classes.includes("font-symbols");
      return (
        <Text
          key={key}
          x={x}
          // O react-pdf não centraliza pela altura: desce a linha de base.
          y={y + size * 0.34}
          textAnchor="middle"
          fill={color}
          style={{
            fontFamily: symbol ? SYMBOLS : BODY,
            fontSize: size,
            fontWeight: attrs["font-weight"] ? 700 : 400,
          }}
        >
          {content === "℞" ? "R" : content}
        </Text>
      );
    }
    default:
      return null;
  }
}

export function PdfWheel({
  chart,
  palette,
  size,
}: {
  chart: ChartData;
  palette: Palette;
  size: number;
}) {
  const svg = parseSvg(
    renderChartWheelSvg(chart, { interactive: false, idPrefix: "pdf" }),
  );
  return (
    <Svg width={size} height={size} viewBox={svg.attrs.viewBox}>
      {svg.children.map((c, i) => draw(c, palette, i))}
    </Svg>
  );
}
