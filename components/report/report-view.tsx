import { ChartWheel } from "@/components/chart/chart-wheel";
import {
  ChartTables,
  TABLES_ID,
  WheelTables,
} from "@/components/report/chart-tables";
import { PdfButton } from "@/components/report/pdf-button";
import {
  ReportReader,
  type ReaderPart,
} from "@/components/report/report-reader";
import { MiniMarkdown } from "@/components/site/mini-markdown";
import type { ChartData } from "@/lib/astro";
import { shortName } from "@/lib/birth/short-name";
import { focusBySection } from "@/lib/reader/focus";
import { subtopicsOf } from "@/lib/reader/subtopics";
import { SITE } from "@/lib/site-config";

export type ReportSection = {
  key: string;
  title: string;
  content: string;
  status: string;
};

/**
 * O mapa astral inteiro: roda, tabelas de posições e o texto por seções. Só
 * recebe dados já prontos; nada aqui calcula posições.
 */
export function ReportView({
  pdfHref,
  productName,
  personName,
  birthSummary,
  chart,
  sections,
}: {
  /** Endereço que baixa o PDF deste mapa. */
  pdfHref: string;
  productName: string;
  /** De quem é o mapa, ou `null` se o perfil foi apagado. */
  personName: string | null;
  /** Linha legível dos dados de nascimento (só no impresso), ou `null`. */
  birthSummary: string | null;
  chart: ChartData;
  sections: ReportSection[];
}) {
  // Partes prontas, na ordem do produto. O destaque de cada parte e de cada
  // subtópico sai de regras fixas sobre o mapa já calculado (sem IA).
  const done = sections.filter((s) => s.status === "done" && s.content);
  const focusByKey = focusBySection(
    done.map((s) => s.key),
    chart,
  );
  const parts: ReaderPart[] = done.map((s) => ({
    key: s.key,
    title: s.title,
    body: <MiniMarkdown text={s.content} headingIdPrefix={s.key} />,
    subs: subtopicsOf(s.content, s.key, chart, focusByKey[s.key]).map(
      ({ id, label, focus }) => ({ id, label, focus }),
    ),
  }));

  return (
    <article className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {/*
       * Na tela, só o nome de quem é o mapa. Marca, produto e dados de
       * nascimento aparecem no impresso (PDF), que não leva o menu do site.
       */}
      <header className="grid gap-1">
        <p className="text-primary hidden text-xs font-medium tracking-widest uppercase print:block">
          {SITE.name}
        </p>
        {/*
         * Na tela, uma linha só, na largura do menu das partes (nome longo é
         * encurtado); no impresso, o nome completo.
         */}
        <h1
          title={personName ?? undefined}
          className="font-heading text-primary truncate text-lg leading-tight font-semibold lg:max-w-[12rem] xl:max-w-[13rem] print:max-w-none print:whitespace-normal"
        >
          {personName ? (
            <>
              <span className="print:hidden">{shortName(personName)}</span>
              <span className="hidden print:inline">{personName}</span>
            </>
          ) : (
            productName
          )}
        </h1>
        {personName && (
          <p className="hidden text-sm print:block">
            {[productName, birthSummary].filter(Boolean).join(" · ")}
          </p>
        )}
      </header>

      {chart.time_unknown && (
        <p className="border-border w-full max-w-3xl rounded-lg border p-4 text-sm">
          Você não informou a hora de nascimento. Por isso o Ascendente, o Meio
          do Céu e as casas não foram calculados, e o mapa astral é mais curto.
          A roda mostra os planetas nos signos, com Áries à esquerda.
        </p>
      )}
      {chart.house_fallback_reason && (
        <p className="border-border w-full max-w-3xl rounded-lg border p-4 text-sm">
          {chart.house_fallback_reason}
        </p>
      )}

      {/* Leitor: menu das partes, texto e a mandala interativa (celular: texto corrido). */}
      {parts.length > 0 && (
        <ReportReader
          parts={parts}
          focusByKey={focusByKey}
          actions={<PdfButton href={pdfHref} />}
          tablesId={TABLES_ID}
          zoom={{
            wheel: (
              <ChartWheel
                chart={chart}
                kv
                idPrefix="relatorio-ampliada"
                title={`Roda ampliada do mapa astral de ${productName}`}
              />
            ),
            tables: <WheelTables chart={chart} />,
          }}
          wheel={
            <ChartWheel
              chart={chart}
              interactive
              idPrefix="relatorio"
              title={`Roda do mapa astral de ${productName}`}
            />
          }
        />
      )}

      <ChartTables chart={chart} />

      <p className="text-muted-foreground mx-auto w-full max-w-3xl border-t pt-6 text-sm">
        Conteúdo para autoconhecimento e entretenimento. Não substitui
        orientação médica, psicológica, financeira ou jurídica, e não faz
        previsões deterministas.
      </p>
    </article>
  );
}
