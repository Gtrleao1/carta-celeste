import type { ChartData } from "@/lib/astro";
import { ELEMENTS, MODALITIES } from "@/lib/astro";
import { PLANET_GLYPHS, SIGN_GLYPHS } from "@/lib/chart-wheel/svg";
import { formatDegree } from "@/lib/reports/chart-summary";

/*
 * Tabelas do mapa (no fim da leitura e junto da mandala ampliada). Só mostram
 * dados já calculados no servidor; nada aqui calcula posições.
 */

/** Id da seção das tabelas, usado pelo menu do leitor. */
export const TABLES_ID = "tabelas";

const ELEMENT_LABEL = {
  fogo: "Fogo",
  terra: "Terra",
  ar: "Ar",
  agua: "Água",
} as const;
const MODALITY_LABEL = {
  cardinal: "Cardinal",
  fixo: "Fixo",
  mutavel: "Mutável",
} as const;
const SYSTEM_LABEL = {
  placidus: "Placidus",
  equal: "Casas iguais",
  whole: "Casas inteiras",
} as const;
const TONE_LABEL = {
  harmonic: "fluidez",
  tense: "tensão",
  neutral: "fusão",
} as const;
/** Cor do elemento, na ordem dos signos (Fogo, Terra, Ar, Água). */
const ELEMENT_TEXT = ["text-fire", "text-earth", "text-air", "text-water"];

function DataTable({
  caption,
  head,
  children,
}: {
  caption: string;
  head: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="print-avoid-break grid content-start gap-2">
      <h3 className="font-heading text-xl font-semibold">{caption}</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[17rem] text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="text-muted-foreground border-b">
            <tr>
              {head.map((h, i) => (
                <th key={i} scope="col" className="py-2 pr-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">{children}</tbody>
        </table>
      </div>
    </div>
  );
}

const Cell = ({ children }: { children: React.ReactNode }) => (
  <td className="py-2 pr-3">{children}</td>
);

/** Símbolo antes do nome: o mesmo desenho que aparece na mandala. */
function Named({
  glyph,
  name,
  className = "text-primary",
}: {
  glyph?: string;
  name: string;
  className?: string;
}) {
  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <span
        aria-hidden="true"
        className={`font-symbols w-5 shrink-0 text-center text-lg leading-none ${className}`}
      >
        {glyph}
      </span>
      {name}
    </span>
  );
}

const Sign = ({ sign, index }: { sign: string; index: number }) => (
  <Named
    glyph={SIGN_GLYPHS[index]}
    name={sign}
    className={ELEMENT_TEXT[index % 4]}
  />
);

const casesTitle = (chart: ChartData) => {
  const system = chart.input.house_system;
  return `Casas${system ? ` (${SYSTEM_LABEL[system]})` : ""}`;
};

/** Planetas, signos e casas ao lado da mandala ampliada. */
export function WheelTables({ chart }: { chart: ChartData }) {
  const angles = [
    { label: "Ascendente", short: "AC", point: chart.ascendant },
    { label: "Meio do Céu", short: "MC", point: chart.midheaven },
  ];
  return (
    <div className="grid content-start gap-6">
      <DataTable caption="Planetas" head={["Planeta", "Signo", "Casa", "Grau"]}>
        {chart.planets.map((p) => (
          <tr key={p.id}>
            <Cell>
              {/* U+FE0E: desenho de texto, nunca emoji. */}
              <Named glyph={`${PLANET_GLYPHS[p.id]}︎`} name={p.name} />
            </Cell>
            <Cell>
              <Sign sign={p.sign} index={p.sign_index} />
            </Cell>
            <Cell>{p.house ?? "—"}</Cell>
            <Cell>
              <span className="whitespace-nowrap">
                {formatDegree(p.degree)}
                {p.retrograde && (
                  <>
                    <span
                      aria-hidden="true"
                      title="Retrógrado"
                      className="font-symbols text-primary"
                    >
                      {" "}
                      ℞
                    </span>
                    <span className="sr-only"> retrógrado</span>
                  </>
                )}
              </span>
            </Cell>
          </tr>
        ))}
        {angles.map(
          ({ label, short, point }) =>
            point && (
              <tr key={short}>
                <Cell>
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <span
                      aria-hidden="true"
                      className="text-primary w-5 shrink-0 text-center text-xs font-bold"
                    >
                      {short}
                    </span>
                    {label}
                  </span>
                </Cell>
                <Cell>
                  <Sign sign={point.sign} index={point.sign_index} />
                </Cell>
                <Cell>—</Cell>
                <Cell>{formatDegree(point.degree)}</Cell>
              </tr>
            ),
        )}
      </DataTable>

      {chart.cusps && (
        <DataTable
          caption={casesTitle(chart)}
          head={["Casa", "Signo na cúspide", "Grau"]}
        >
          {chart.cusps.map((c) => (
            <tr key={c.house}>
              <Cell>{c.house}</Cell>
              <Cell>
                <Sign sign={c.sign} index={c.sign_index} />
              </Cell>
              <Cell>{formatDegree(c.degree)}</Cell>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

/** Todas as tabelas, no fim da leitura (e no impresso pelo navegador). */
export function ChartTables({ chart }: { chart: ChartData }) {
  const planetName = new Map(chart.planets.map((p) => [p.id, p.name]));

  return (
    <section
      id={TABLES_ID}
      aria-labelledby="tabelas-titulo"
      className="print-page-break mx-auto grid w-full max-w-3xl scroll-mt-20 gap-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="tabelas-titulo" className="font-heading text-2xl font-semibold">
          Tabelas do mapa
        </h2>
        <a
          href="#leitor-texto"
          className="no-print text-muted-foreground hover:text-foreground focus-visible:ring-ring/60 rounded-md text-sm underline underline-offset-4 outline-none focus-visible:ring-3"
        >
          ↑ Voltar ao texto
        </a>
      </div>

      <DataTable
        caption="Planetas"
        head={["Corpo", "Signo", "Grau", "Casa", "Movimento"]}
      >
        {chart.planets.map((p) => (
          <tr key={p.id}>
            <Cell>{p.name}</Cell>
            <Cell>{p.sign}</Cell>
            <Cell>{formatDegree(p.degree)}</Cell>
            <Cell>{p.house ?? "—"}</Cell>
            <Cell>{p.retrograde ? "Retrógrado ℞" : "Direto"}</Cell>
          </tr>
        ))}
      </DataTable>

      {chart.ascendant && chart.midheaven && (
        <DataTable caption="Ângulos" head={["Ponto", "Signo", "Grau"]}>
          <tr>
            <Cell>Ascendente</Cell>
            <Cell>{chart.ascendant.sign}</Cell>
            <Cell>{formatDegree(chart.ascendant.degree)}</Cell>
          </tr>
          <tr>
            <Cell>Meio do Céu</Cell>
            <Cell>{chart.midheaven.sign}</Cell>
            <Cell>{formatDegree(chart.midheaven.degree)}</Cell>
          </tr>
        </DataTable>
      )}

      {chart.cusps && (
        <DataTable
          caption={casesTitle(chart)}
          head={["Casa", "Signo na cúspide", "Grau", "Regente"]}
        >
          {chart.cusps.map((c) => (
            <tr key={c.house}>
              <Cell>{c.house}</Cell>
              <Cell>{c.sign}</Cell>
              <Cell>{formatDegree(c.degree)}</Cell>
              <Cell>{c.ruler}</Cell>
            </tr>
          ))}
        </DataTable>
      )}

      {chart.aspects.length > 0 && (
        <DataTable
          caption="Aspectos"
          head={["Planeta", "Aspecto", "Planeta", "Orbe", "Natureza"]}
        >
          {chart.aspects.map((a) => (
            <tr key={`${a.planet_a}-${a.type}-${a.planet_b}`}>
              <Cell>{planetName.get(a.planet_a)}</Cell>
              <Cell>{a.name}</Cell>
              <Cell>{planetName.get(a.planet_b)}</Cell>
              <Cell>{formatDegree(a.orb)}</Cell>
              <Cell>{TONE_LABEL[a.tone]}</Cell>
            </tr>
          ))}
        </DataTable>
      )}

      <div className="print-avoid-break grid gap-6 sm:grid-cols-2">
        <DataTable caption="Elementos" head={["Elemento", "Planetas"]}>
          {ELEMENTS.map((e) => (
            <tr key={e}>
              <Cell>{ELEMENT_LABEL[e]}</Cell>
              <Cell>{chart.elements[e]}</Cell>
            </tr>
          ))}
        </DataTable>
        <DataTable caption="Modalidades" head={["Modalidade", "Planetas"]}>
          {MODALITIES.map((m) => (
            <tr key={m}>
              <Cell>{MODALITY_LABEL[m]}</Cell>
              <Cell>{chart.modalities[m]}</Cell>
            </tr>
          ))}
        </DataTable>
      </div>
    </section>
  );
}
