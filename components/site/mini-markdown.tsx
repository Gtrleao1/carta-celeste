import { parseMarkdown, type Inline } from "@/lib/markdown";

function Inlines({ items }: { items: Inline[] }) {
  return items.map((inline, i) =>
    inline.type === "strong" ? (
      <strong key={i}>{inline.text}</strong>
    ) : inline.type === "em" ? (
      <em key={i}>{inline.text}</em>
    ) : (
      inline.text
    ),
  );
}

/**
 * Renderiza o Markdown mínimo de `lib/markdown.ts`. Gera só elementos de texto
 * do React, nunca HTML cru, então é seguro para conteúdo vindo do banco ou da IA.
 */
export function MiniMarkdown({
  text,
  headingIdPrefix,
}: {
  text: string;
  /**
   * Quando informado, cada subtítulo (`###`) ganha o `id` `<prefixo>-sub-<n>`
   * (n = ordem do subtítulo, a partir de 0), o endereço que o leitor usa para
   * levar a pessoa até ele (`subtopicsOf` gera os mesmos ids).
   */
  headingIdPrefix?: string;
}) {
  let h3Count = 0;
  return (
    <div className="grid gap-3">
      {parseMarkdown(text).map((block, i) => {
        switch (block.type) {
          case "ul":
            return (
              <ul
                key={i}
                className="marker:text-primary list-disc space-y-1 pl-5"
              >
                {block.items.map((item, j) => (
                  <li key={j}>
                    <Inlines items={item} />
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol
                key={i}
                className="marker:text-primary list-decimal space-y-1 pl-5"
              >
                {block.items.map((item, j) => (
                  <li key={j}>
                    <Inlines items={item} />
                  </li>
                ))}
              </ol>
            );
          case "h3":
            return (
              <h3
                key={i}
                id={
                  headingIdPrefix
                    ? `${headingIdPrefix}-sub-${h3Count++}`
                    : undefined
                }
                // Bem maior que o texto (a Cormorant tem letra baixa) e em
                // latão; o tamanho acompanha o do texto ao redor.
                className="font-heading text-primary print-avoid-break mt-6 scroll-mt-40 text-[1.5em] leading-tight font-semibold text-balance first:mt-0"
              >
                <Inlines items={block.inlines} />
              </h3>
            );
          case "h4":
            return (
              <h4
                key={i}
                className="font-heading print-avoid-break mt-3 text-[1.2em] leading-snug font-semibold first:mt-0"
              >
                <Inlines items={block.inlines} />
              </h4>
            );
          default:
            return (
              <p key={i}>
                <Inlines items={block.inlines} />
              </p>
            );
        }
      })}
    </div>
  );
}
