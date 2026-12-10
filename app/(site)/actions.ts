"use server";

import { createClient as createTokenClient } from "@supabase/supabase-js";
import { headers } from "next/headers";

import type { FormState } from "@/lib/auth/form-state";
import { saveBirthProfile } from "@/lib/birth/save-profile";
import { createCheckout } from "@/lib/checkout/create-checkout";
import { runStartPurchase } from "@/lib/checkout/start-purchase";
import { createMpPreference } from "@/lib/payments/mercadopago";
import { getProductBySlug } from "@/lib/products";
import { clientIpFromHeaders, withinRateLimit } from "@/lib/rate-limit";
import { getSiteUrl } from "@/lib/site-url";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { readAttribution } from "@/lib/tracking/capture";
import { saveAttribution } from "@/lib/tracking/send";

/**
 * Formulário da compra (home e /cadastro): cria a conta já ativa, entra nela,
 * guarda os dados de nascimento e abre o pedido, de uma vez (regras em
 * `runStartPurchase`). Decisão do dono (2026-12-10): sem confirmar o e-mail
 * antes de pagar. O navegador recebe o endereço do pagamento e segue para ele.
 */
export async function startPurchase(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = createAdminClient();
  const requestHeaders = await headers();
  const ip = clientIpFromHeaders(requestHeaders);

  const { state } = await runStartPurchase(
    {
      // Mesmo balde do cadastro: este formulário também revela se o e-mail tem conta.
      underRateLimit: () => withinRateLimit(admin, `cadastro:${ip}`, 10, 3600),
      productExists: async (slug) => Boolean(await getProductBySlug(slug)),
      signUp: async ({ email, password, fullName }) => {
        // Conta já confirmada (decisão do dono): nenhum e-mail sai agora.
        const created = await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          // O gatilho handle_new_user copia estes metadados para `profiles`.
          user_metadata: {
            full_name: fullName,
            accepted_terms_at: new Date().toISOString(),
          },
        });
        if (created.error || !created.data.user) {
          return { data: null, error: created.error ?? {} };
        }
        // Entra na conta: a sessão vai nos cookies desta resposta.
        const supabase = await createClient();
        const { data } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        return {
          data: { user: created.data.user, session: data.session },
          error: null,
        };
      },
      saveProfile: async (userId, birth) => {
        const saved = await saveBirthProfile(admin, userId, birth);
        return saved.ok ? saved.profile.id : null;
      },
      startCheckout: async ({
        userId,
        email,
        accessToken,
        profileId,
        slug,
      }) => {
        // Os cookies desta resposta ainda não valem nesta mesma requisição:
        // o cliente da pessoa usa o token da sessão que acabou de abrir.
        const userClient = createTokenClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          {
            global: { headers: { Authorization: `Bearer ${accessToken}` } },
            auth: { persistSession: false, autoRefreshToken: false },
          },
        );
        const siteUrl = await getSiteUrl();
        try {
          const result = await createCheckout({
            userClient,
            admin,
            user: { id: userId, email },
            input: { productSlug: slug, birthProfileId: profileId },
            siteUrl,
            createPreference: createMpPreference,
            mode: process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY
              ? "bricks"
              : "pro",
          });
          if (!result.ok) return null;
          await saveAttribution(
            admin,
            result.orderId,
            readAttribution(requestHeaders),
            `${siteUrl}/pedido/${result.orderId}/retorno`,
          );
          return result.url;
        } catch (e) {
          console.error(
            "[compra] não abriu o pedido pelo formulário:",
            e instanceof Error ? e.name : "erro",
          );
          return null;
        }
      },
    },
    formData,
  );

  return state;
}
