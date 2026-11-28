import { z } from "zod";

import type { ChartData } from "@/lib/astro";
import { formatBirthSummary } from "@/lib/birth/summary";
import { birthLines, pdfFileName } from "@/lib/pdf/meta";
import { renderMapPdf } from "@/lib/pdf/render";
import { withinRateLimit } from "@/lib/rate-limit";
import type { SectionState } from "@/lib/reports/types";
import { getSiteUrl } from "@/lib/site-url";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 60;

const fail = (status: number, error: string) =>
  Response.json({ error }, { status });

/**
 * Baixa o mapa em PDF. O id é o do pedido; tudo é lido com a sessão da pessoa
 * (a RLS só mostra o que é dela) e o arquivo é montado na hora, sem guardar.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return fail(400, "Pedido inválido.");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail(401, "Entre na sua conta para baixar o mapa.");

  const { data: order } = await supabase
    .from("orders")
    .select("status, product_id, birth_profile_id")
    .eq("id", id)
    .maybeSingle();
  if (!order) return fail(404, "Mapa não encontrado.");
  if (order.status !== "ready")
    return fail(409, "O mapa ainda não está pronto.");

  // Montar o arquivo custa processamento: no máximo 30 por hora por conta.
  if (
    !(await withinRateLimit(createAdminClient(), `pdf:${user.id}`, 30, 3600))
  ) {
    return fail(429, "Muitos downloads seguidos. Tente de novo em instantes.");
  }

  const [{ data: report }, { data: product }, { data: birth }] =
    await Promise.all([
      supabase
        .from("reports")
        .select("chart_data, sections")
        .eq("order_id", id)
        .maybeSingle(),
      supabase
        .from("products")
        .select("name")
        .eq("id", order.product_id)
        .maybeSingle(),
      order.birth_profile_id
        ? supabase
            .from("birth_profiles")
            .select(
              "name, birth_date, birth_time, time_unknown, city_name, timezone",
            )
            .eq("id", order.birth_profile_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);
  if (!report?.chart_data) return fail(409, "O mapa ainda não está pronto.");

  try {
    const pdf = await renderMapPdf({
      productName: product?.name ?? "Mapa astral",
      personName: birth?.name ?? null,
      birthLines: birth
        ? birthLines(
            formatBirthSummary({
              birthDate: birth.birth_date,
              birthTime: birth.time_unknown
                ? null
                : (birth.birth_time?.slice(0, 5) ?? null),
              timezone: birth.timezone,
              cityName: birth.city_name,
            }),
          )
        : [],
      chart: report.chart_data as ChartData,
      sections: (report.sections as SectionState[]).filter(
        (s) => s.status === "done" && s.content,
      ),
      siteHost: new URL(await getSiteUrl()).host,
    });
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${pdfFileName(birth?.name ?? null)}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    // Sem a mensagem: ela pode repetir trechos do texto ou o nome.
    console.error(
      "[pdf] falha ao montar o arquivo:",
      e instanceof Error ? e.name : "erro",
    );
    return fail(500, "Não foi possível gerar o PDF agora. Tente de novo.");
  }
}
