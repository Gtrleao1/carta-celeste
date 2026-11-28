/**
 * O PDF do mapa: capa, sumário, o céu em uma página, as partes do texto, as
 * posições e o encerramento. Só recebe dados prontos; nada aqui calcula
 * posições nem chama a IA.
 */
import {
  Circle,
  Document,
  Page,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";

import type { ChartData } from "@/lib/astro";
import { ELEMENTS, MODALITIES } from "@/lib/astro";
import { parseMarkdown, type Block, type Inline } from "@/lib/markdown";
import { formatDegree } from "@/lib/reports/chart-summary";
import { DISCLAIMER, SITE } from "@/lib/site-config";

import {
  BODY,
  HEADING,
  NIGHT,
  PAPER,
  printable as t,
  SYMBOLS,
  type Palette,
} from "./theme";
import { PdfWheel } from "./wheel";

export type MapPdfData = {
  productName: string;
  /** Nome de quem é o mapa, ou `null` se o perfil foi apagado. */
  personName: string | null;
  /** Data, hora e cidade em linhas legíveis. */
  birthLines: string[];
  chart: ChartData;
  sections: { key: string; title: string; content: string }[];
  siteHost: string;
};

/** Página em que cada parte começa (preenchido na primeira montagem). */
export type PageIndex = Record<string, number>;

export const APPENDIX_KEY = "posicoes";

const SIDE = 63;
// O react-pdf soma à entrelinha a altura natural da fonte: 1 já dá um texto
// arejado (perto de 1,6 do tamanho da letra).
const LEADING = 0.96;

const s = StyleSheet.create({
  page: {
    backgroundColor: PAPER.background,
    color: PAPER.foreground,
    fontFamily: BODY,
    fontSize: 10.5,
    paddingTop: 70,
    paddingBottom: 70,
    paddingHorizontal: SIDE,
  },
  night: {
    backgroundColor: NIGHT.background,
    color: NIGHT.foreground,
    fontFamily: BODY,
    alignItems: "center",
    paddingHorizontal: SIDE,
  },
  running: {
    position: "absolute",
    top: 32,
    left: SIDE,
    right: SIDE,
    paddingBottom: 7,
    borderBottomWidth: 0.75,
    borderBottomColor: PAPER.line,
    fontSize: 7.5,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    color: PAPER.primary,
  },
  footLine: {
    position: "absolute",
    bottom: 46,
    left: SIDE,
    right: SIDE,
    height: 0.75,
    backgroundColor: PAPER.line,
  },
  footLeft: {
    position: "absolute",
    bottom: 31,
    left: SIDE,
    fontSize: 8,
    color: PAPER.muted,
  },
  footRight: {
    position: "absolute",
    bottom: 31,
    right: SIDE,
    width: 60,
    textAlign: "right",
    fontSize: 8,
    color: PAPER.muted,
  },
  title: {
    fontFamily: HEADING,
    fontWeight: 600,
    fontSize: 30,
    lineHeight: 1,
  },
  partTitle: {
    fontFamily: HEADING,
    fontWeight: 600,
    fontSize: 36,
    lineHeight: 1,
  },
  glyph: { position: "absolute", top: 64, right: SIDE },
  partNumber: {
    fontFamily: HEADING,
    fontWeight: 600,
    fontSize: 42,
    lineHeight: 1,
    color: PAPER.primary,
    opacity: 0.75,
    marginBottom: 4,
  },
  h3: {
    fontFamily: HEADING,
    fontWeight: 600,
    fontSize: 17.5,
    lineHeight: 1.05,
    color: PAPER.primary,
    marginTop: 15,
    marginBottom: 8,
  },
  h4: {
    fontFamily: HEADING,
    fontWeight: 600,
    fontSize: 13.5,
    marginTop: 6,
    marginBottom: 4,
  },
  p: { lineHeight: LEADING, marginBottom: 7 },
  strong: { fontWeight: 700 },
  box: {
    backgroundColor: PAPER.card,
    borderLeftWidth: 2,
    borderLeftColor: PAPER.primary,
    paddingTop: 11,
    paddingBottom: 4,
    paddingHorizontal: 15,
    marginTop: 4,
    marginBottom: 11,
  },
  item: { flexDirection: "row", marginBottom: 6 },
  bullet: {
    width: 4,
    height: 4,
    backgroundColor: PAPER.primary,
    transform: "rotate(45deg)",
    marginTop: 6,
    marginRight: 9,
  },
  ordinal: {
    width: 15,
    fontWeight: 700,
    color: PAPER.primary,
    lineHeight: LEADING,
  },
  itemText: { flex: 1, lineHeight: LEADING },
  closing: { marginTop: 12 },
  closingQuote: {
    fontFamily: HEADING,
    fontWeight: 600,
    fontSize: 15,
    lineHeight: 1.2,
    color: PAPER.primary,
    textAlign: "center",
    paddingHorizontal: 30,
  },
  closingRule: {
    alignSelf: "center",
    width: 80,
    height: 0.75,
    backgroundColor: PAPER.primary,
    opacity: 0.6,
    marginBottom: 12,
  },
  tocRow: { flexDirection: "row", alignItems: "flex-end", marginBottom: 17 },
  tocNumber: {
    width: 28,
    fontFamily: HEADING,
    fontWeight: 600,
    fontSize: 15,
    color: PAPER.primary,
  },
  tocTitle: { fontSize: 11.5 },
  tocLeader: {
    flex: 1,
    marginHorizontal: 8,
    marginBottom: 3,
    borderBottomWidth: 0.75,
    borderBottomColor: PAPER.line,
    borderBottomStyle: "dotted",
  },
  tocPage: {
    fontSize: 10.5,
    color: PAPER.muted,
    width: 18,
    textAlign: "right",
  },
  cards: { flexDirection: "row", gap: 9, marginTop: 6 },
  card: {
    flex: 1,
    alignItems: "center",
    borderWidth: 0.75,
    borderColor: PAPER.line,
    borderRadius: 6,
    paddingVertical: 9,
  },
  cardLabel: {
    fontSize: 7,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    color: PAPER.primary,
  },
  cardSign: { fontFamily: HEADING, fontWeight: 600, fontSize: 19 },
  cardInfo: { fontSize: 8.5, color: PAPER.muted },
  bars: { flexDirection: "row", flexWrap: "wrap", marginTop: 14 },
  bar: {
    width: "50%",
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 18,
    marginBottom: 7,
  },
  barLabel: { width: 34, fontSize: 9 },
  barTrack: { flex: 1, height: 4, backgroundColor: "#ecebe8", borderRadius: 2 },
  barValue: { width: 14, textAlign: "right", fontSize: 9, color: PAPER.muted },
  tableTitle: {
    fontFamily: HEADING,
    fontWeight: 600,
    fontSize: 16,
    color: PAPER.primary,
    marginTop: 14,
    marginBottom: 7,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.75,
    borderBottomColor: PAPER.line,
    paddingVertical: 5,
    paddingHorizontal: 5,
  },
  headRow: { borderBottomColor: PAPER.primary },
  cell: { flex: 1, fontSize: 9 },
  headCell: {
    flex: 1,
    fontSize: 7,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: PAPER.primary,
  },
});

/** Filete com losango, assinatura visual dos títulos. */
function Rule({
  palette = PAPER,
  centered = false,
}: {
  palette?: Palette;
  centered?: boolean;
}) {
  const line = { height: 0.75, backgroundColor: palette.primary };
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: centered ? "center" : "flex-start",
        marginTop: 10,
        marginBottom: 18,
        width: "100%",
      }}
    >
      <View style={{ ...line, width: 38 }} />
      <View
        style={{
          width: 4,
          height: 4,
          backgroundColor: palette.primary,
          transform: "rotate(45deg)",
          marginHorizontal: 8,
        }}
      />
      <View
        style={
          centered
            ? { ...line, width: 38 }
            : { ...line, flex: 1, opacity: 0.25 }
        }
      />
    </View>
  );
}

/** Pontos de céu, em posições fixas, atrás da capa e do encerramento. */
function Stars() {
  const stars = Array.from({ length: 70 }, (_, i) => ({
    x: (i * 137.5) % 595,
    y: (i * 89.3 + (i % 7) * 41) % 818,
    r: i % 9 === 0 ? 1.4 : 0.7,
  }));
  return (
    // Um pouco menor que a folha: do tamanho exato o react-pdf reclama que
    // não cabe.
    <Svg
      width={595}
      height={820}
      style={{ position: "absolute", top: 10, left: 0 }}
    >
      {stars.map((p, i) => (
        <Circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={p.r}
          fill={NIGHT.primary}
          fillOpacity={0.35}
        />
      ))}
    </Svg>
  );
}

function Running({ label }: { label: (subPage: number) => string }) {
  return (
    <Text
      fixed
      style={s.running}
      render={({ subPageNumber }) => label(subPageNumber ?? 1)}
    />
  );
}

function Footer({ who }: { who: string }) {
  return (
    <>
      <View fixed style={s.footLine} />
      <Text fixed style={s.footLeft}>
        {who}
      </Text>
      <Text
        fixed
        style={s.footRight}
        render={({ pageNumber }) => String(pageNumber)}
      />
    </>
  );
}

/** Anota em que página a parte começou. */
function Mark({ id, index }: { id: string; index: PageIndex }) {
  return (
    <View
      render={({ pageNumber }) => {
        index[id] ??= pageNumber;
        return null;
      }}
    />
  );
}

// O texto comum vai solto: um <Text> aninhado multiplica a entrelinha.
const Inlines = ({ items }: { items: Inline[] }) =>
  items.map((inline, i) =>
    inline.type === "strong" ? (
      <Text key={i} style={s.strong}>
        {t(inline.text)}
      </Text>
    ) : (
      t(inline.text)
    ),
  );

const length = (inlines: Inline[]) =>
  inlines.reduce((n, i) => n + i.text.length, 0);

function TextBlock({ block, last }: { block: Block; last: boolean }) {
  switch (block.type) {
    case "h3":
      return (
        <Text style={s.h3} minPresenceAhead={70}>
          <Inlines items={block.inlines} />
        </Text>
      );
    case "h4":
      return (
        <Text style={s.h4} minPresenceAhead={50}>
          <Inlines items={block.inlines} />
        </Text>
      );
    case "ul":
    case "ol":
      return (
        <View style={s.box}>
          {block.items.map((item, i) => (
            <View key={i} style={s.item} wrap={false}>
              {block.type === "ul" ? (
                <View style={s.bullet} />
              ) : (
                <Text style={s.ordinal}>{i + 1}.</Text>
              )}
              <Text style={s.itemText}>
                <Inlines items={item} />
              </Text>
            </View>
          ))}
        </View>
      );
    default:
      // O último parágrafo é o fechamento da parte: separado e, se for curto,
      // em destaque.
      if (last) {
        const quote = length(block.inlines) <= 220;
        return (
          <View style={s.closing} wrap={false}>
            <View style={s.closingRule} />
            <Text style={quote ? s.closingQuote : s.p}>
              <Inlines items={block.inlines} />
            </Text>
          </View>
        );
      }
      return (
        // Duas linhas, no mínimo, de cada lado da quebra de página.
        <Text style={s.p} orphans={2} widows={2}>
          <Inlines items={block.inlines} />
        </Text>
      );
  }
}

/**
 * Quantos blocos finais andam juntos: o fechamento e o que vem logo antes dele
 * (com o subtítulo, quando o anterior é só um título).
 */
function tail(blocks: Block[]): number {
  if (blocks.length < 3) return 1;
  const before = blocks[blocks.length - 3];
  return before.type === "h3" || before.type === "h4" ? 3 : 2;
}

/** Símbolo do planeta que dá nome à parte. */
const PART_GLYPH: Record<string, string> = {
  lua: "☽",
  "mente-comunicacao": "☿",
  "amor-valores": "♀",
  "acao-desejo": "♂",
  "crescimento-desafios": "♃",
  geracoes: "♅",
};

function Glyph({ part }: { part: string }) {
  if (part === "sol") {
    return (
      <Svg width={52} height={52} viewBox="0 0 52 52" style={{ opacity: 0.4 }}>
        <Circle
          cx={26}
          cy={26}
          r={21}
          fill="none"
          stroke={PAPER.primary}
          strokeWidth={3}
        />
        <Circle cx={26} cy={26} r={5} fill={PAPER.primary} />
      </Svg>
    );
  }
  const glyph = PART_GLYPH[part];
  return glyph ? (
    <Text
      style={{
        fontFamily: SYMBOLS,
        fontSize: 52,
        color: PAPER.primary,
        opacity: 0.4,
      }}
    >
      {glyph}
    </Text>
  ) : null;
}

function Table({
  title,
  head,
  rows,
}: {
  title: string;
  head: string[];
  rows: (string | number)[][];
}) {
  return (
    <View>
      <Text style={s.tableTitle} minPresenceAhead={60}>
        {title}
      </Text>
      <View style={[s.row, s.headRow]} wrap={false}>
        {head.map((h, i) => (
          <Text key={i} style={s.headCell}>
            {h}
          </Text>
        ))}
      </View>
      {rows.map((row, i) => (
        <View
          key={i}
          style={[s.row, i % 2 ? { backgroundColor: PAPER.card } : {}]}
          wrap={false}
        >
          {row.map((c, j) => (
            <Text key={j} style={s.cell}>
              {t(String(c))}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

const ELEMENT = {
  fogo: ["Fogo", PAPER.fire],
  terra: ["Terra", PAPER.earth],
  ar: ["Ar", PAPER.air],
  agua: ["Água", PAPER.water],
} as const;
const MODALITY = {
  cardinal: "Cardinal",
  fixo: "Fixo",
  mutavel: "Mutável",
} as const;
const SYSTEM = {
  placidus: "Placidus",
  equal: "casas iguais",
  whole: "casas inteiras",
} as const;
const TONE = {
  harmonic: "fluidez",
  tense: "tensão",
  neutral: "fusão",
} as const;

function SkyPage({ chart, who }: { chart: ChartData; who: string }) {
  const planet = (id: string) => chart.planets.find((p) => p.id === id)!;
  const info = (degree: number, house: number | null) =>
    t(`${formatDegree(degree)}${house ? ` · casa ${house}` : ""}`);
  const cards: [string, string, string][] = [
    [
      "Sol",
      planet("sun").sign,
      info(planet("sun").degree, planet("sun").house),
    ],
    [
      "Lua",
      planet("moon").sign,
      info(planet("moon").degree, planet("moon").house),
    ],
  ];
  if (chart.ascendant) {
    cards.push([
      "Ascendente",
      chart.ascendant.sign,
      info(chart.ascendant.degree, null),
    ]);
  }
  return (
    <Page size="A4" style={s.page}>
      <Running label={() => "Seu céu"} />
      <Text style={s.title}>O céu do seu nascimento</Text>
      <Rule />
      <View style={{ alignItems: "center", marginBottom: 12 }}>
        <PdfWheel chart={chart} palette={PAPER} size={392} />
      </View>
      <View style={s.cards}>
        {cards.map(([label, sign, detail]) => (
          <View key={label} style={s.card}>
            <Text style={s.cardLabel}>{label}</Text>
            <Text style={s.cardSign}>{sign}</Text>
            <Text style={s.cardInfo}>{detail}</Text>
          </View>
        ))}
      </View>
      <View style={s.bars}>
        {ELEMENTS.map((e) => (
          <View key={e} style={s.bar}>
            <Text style={s.barLabel}>{ELEMENT[e][0]}</Text>
            <View style={s.barTrack}>
              <View
                style={{
                  height: 4,
                  borderRadius: 2,
                  width: `${chart.elements[e] * 10}%`,
                  backgroundColor: ELEMENT[e][1],
                }}
              />
            </View>
            <Text style={s.barValue}>{chart.elements[e]}</Text>
          </View>
        ))}
      </View>
      {chart.time_unknown && (
        <Text style={[s.p, { color: PAPER.muted, marginTop: 6 }]}>
          Sem a hora de nascimento, o Ascendente, o Meio do Céu e as casas não
          foram calculados. A roda mostra os planetas nos signos, com Áries à
          esquerda.
        </Text>
      )}
      {chart.house_fallback_reason && (
        <Text style={[s.p, { color: PAPER.muted, marginTop: 6 }]}>
          {t(chart.house_fallback_reason)}
        </Text>
      )}
      <Footer who={who} />
    </Page>
  );
}

function Appendix({
  chart,
  who,
  index,
}: {
  chart: ChartData;
  who: string;
  index: PageIndex;
}) {
  const name = new Map(chart.planets.map((p) => [p.id, p.name]));
  const system = chart.input.house_system;
  return (
    <Page size="A4" style={s.page}>
      <Running label={() => "Apêndice"} />
      <Mark id={APPENDIX_KEY} index={index} />
      <Text style={s.title}>Posições do seu céu</Text>
      <Rule />
      <Table
        title="Planetas"
        head={["Corpo", "Signo", "Grau", "Casa", "Movimento"]}
        rows={chart.planets.map((p) => [
          p.name,
          p.sign,
          formatDegree(p.degree),
          p.house ?? "—",
          p.retrograde ? "Retrógrado" : "Direto",
        ])}
      />
      {chart.ascendant && chart.midheaven && (
        <Table
          title="Ângulos"
          head={["Ponto", "Signo", "Grau"]}
          rows={[
            [
              "Ascendente",
              chart.ascendant.sign,
              formatDegree(chart.ascendant.degree),
            ],
            [
              "Meio do Céu",
              chart.midheaven.sign,
              formatDegree(chart.midheaven.degree),
            ],
          ]}
        />
      )}
      {chart.cusps && (
        <Table
          title={`Casas${system ? ` (${SYSTEM[system]})` : ""}`}
          head={["Casa", "Signo na cúspide", "Grau", "Regente"]}
          rows={chart.cusps.map((c) => [
            c.house,
            c.sign,
            formatDegree(c.degree),
            c.ruler,
          ])}
        />
      )}
      {chart.aspects.length > 0 && (
        <Table
          title="Aspectos"
          head={["Planeta", "Aspecto", "Planeta", "Orbe", "Natureza"]}
          rows={chart.aspects.map((a) => [
            name.get(a.planet_a)!,
            a.name,
            name.get(a.planet_b)!,
            formatDegree(a.orb),
            TONE[a.tone],
          ])}
        />
      )}
      <Table
        title="Elementos"
        head={["Elemento", "Planetas"]}
        rows={ELEMENTS.map((e) => [ELEMENT[e][0], chart.elements[e]])}
      />
      <Table
        title="Modalidades"
        head={["Modalidade", "Planetas"]}
        rows={MODALITIES.map((m) => [MODALITY[m], chart.modalities[m]])}
      />
      <Footer who={who} />
    </Page>
  );
}

export function MapDocument({
  data,
  index,
  pages,
}: {
  data: MapPdfData;
  /** Recebe as páginas de cada parte durante a montagem. */
  index: PageIndex;
  /** Páginas já conhecidas, mostradas no sumário. */
  pages: PageIndex;
}) {
  const { chart, sections } = data;
  const name = t(data.personName ?? data.productName);
  const who = `${SITE.name} · ${name}`;
  const total = sections.length;
  const two = (n: number) => String(n).padStart(2, "0");

  const toc: [string, string, string][] = [
    ...sections.map(
      (p, i) => [two(i + 1), t(p.title), p.key] as [string, string, string],
    ),
    ["+", "Posições do seu céu", APPENDIX_KEY],
  ];

  const night = (children: ReactNode) => (
    <Page size="A4" style={s.night}>
      <Stars />
      {children}
    </Page>
  );

  return (
    <Document
      title={`${data.productName} — ${name}`}
      author={SITE.name}
      creator={SITE.name}
      producer={SITE.name}
      language="pt-BR"
    >
      {night(
        <>
          <Text
            style={{
              fontFamily: HEADING,
              fontWeight: 600,
              fontSize: 23,
              color: NIGHT.primary,
              marginTop: 66,
            }}
          >
            {SITE.name}
          </Text>
          <Text
            style={{
              fontSize: 8.5,
              letterSpacing: 2.6,
              textTransform: "uppercase",
              color: NIGHT.muted,
              marginTop: 8,
              marginBottom: 34,
            }}
          >
            {t(data.productName)}
          </Text>
          <PdfWheel chart={chart} palette={NIGHT} size={366} />
          <Text
            style={{
              fontFamily: HEADING,
              fontWeight: 600,
              fontSize: name.length > 28 ? 27 : 36,
              lineHeight: 1,
              textAlign: "center",
              marginTop: 30,
            }}
          >
            {name}
          </Text>
          <Rule palette={NIGHT} centered />
          {data.birthLines.map((line) => (
            <Text
              key={line}
              style={{ fontSize: 11.5, color: NIGHT.muted, marginBottom: 4 }}
            >
              {t(line)}
            </Text>
          ))}
          <Text
            style={{
              position: "absolute",
              bottom: 44,
              fontFamily: HEADING,
              fontWeight: 600,
              fontSize: 17,
              color: NIGHT.primary,
            }}
          >
            Seu céu, sua história.
          </Text>
        </>,
      )}

      <Page size="A4" style={s.page}>
        <Running label={() => "Seu mapa"} />
        <Text style={s.title}>Sumário</Text>
        <Rule />
        {toc.map(([number, title, key]) => (
          <View key={key} style={s.tocRow}>
            <Text style={s.tocNumber}>{number}</Text>
            <Text style={s.tocTitle}>{title}</Text>
            <View style={s.tocLeader} />
            <Text style={s.tocPage}>{pages[key] ?? " "}</Text>
          </View>
        ))}
        <Footer who={who} />
      </Page>

      <SkyPage chart={chart} who={who} />

      {sections.map((part, i) => {
        const blocks = parseMarkdown(part.content);
        return (
          <Page key={part.key} size="A4" style={s.page}>
            <Running
              label={(sub) =>
                sub === 1 ? `Parte ${i + 1} de ${total}` : t(part.title)
              }
            />
            <Mark id={part.key} index={index} />
            {/* O símbolo flutua no canto: não empurra o número nem o título. */}
            <View style={s.glyph}>
              <Glyph part={part.key} />
            </View>
            <Text style={s.partNumber}>{two(i + 1)}</Text>
            <Text style={s.partTitle}>{t(part.title)}</Text>
            <Rule />
            {blocks.slice(0, -tail(blocks)).map((block, j) => (
              <TextBlock key={j} block={block} last={false} />
            ))}
            {/* O fechamento nunca vai sozinho para uma folha. */}
            <View wrap={false}>
              {blocks.slice(-tail(blocks)).map((block, j, end) => (
                <TextBlock key={j} block={block} last={j === end.length - 1} />
              ))}
            </View>
            <Footer who={who} />
          </Page>
        );
      })}

      <Appendix chart={chart} who={who} index={index} />

      {night(
        <View
          style={{
            flex: 1,
            width: "100%",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View style={{ opacity: 0.55, marginBottom: 30 }}>
            <PdfWheel chart={chart} palette={NIGHT} size={180} />
          </View>
          <Text
            style={{
              fontFamily: HEADING,
              fontWeight: 600,
              fontSize: 30,
              color: NIGHT.primary,
            }}
          >
            Seu céu, sua história.
          </Text>
          <Rule palette={NIGHT} centered />
          <Text
            style={{
              fontSize: 11,
              lineHeight: 1.15,
              textAlign: "center",
              maxWidth: 330,
            }}
          >
            Que este mapa seja um espelho amigo, para consultar sempre que
            quiser se lembrar do que há de bom em você.
          </Text>
          <Text style={{ fontSize: 10, color: NIGHT.primary, marginTop: 22 }}>
            {data.siteHost}
          </Text>
          <Text
            style={{
              position: "absolute",
              bottom: 42,
              left: SIDE,
              right: SIDE,
              fontSize: 8,
              lineHeight: 1.2,
              textAlign: "center",
              color: NIGHT.muted,
            }}
          >
            {DISCLAIMER} Não faz previsões deterministas.
          </Text>
        </View>,
      )}
    </Document>
  );
}
