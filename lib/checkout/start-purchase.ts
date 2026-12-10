import { fieldErrorsFrom, type FormState } from "@/lib/auth/form-state";
import { signUpSchema } from "@/lib/auth/schemas";
import { isExistingAccount } from "@/lib/auth/signup-result";
import { birthProfileFromForm, birthProfileSchema } from "@/lib/birth/schemas";
import type { BirthProfileInput } from "@/lib/birth/schemas";

import { purchasePath } from "./purchase-path";

/**
 * Compra começada pela home: um formulário só cria a conta e guarda os dados de
 * nascimento. Lógica pura, com as dependências injetadas (como `payOrder`), para
 * testar sem rede; a Server Action só liga as dependências reais.
 *
 * Ordem: valida tudo → limite de tentativas → produto existe → cria a conta →
 * guarda o perfil → abre o pedido → vai direto ao pagamento. O perfil só é
 * guardado para conta recém-criada: se o e-mail já tem conta, nada é gravado
 * (ninguém escreve na conta de outra pessoa).
 *
 * Decisão do dono (2026-12-10): a conta fica ativa na hora, sem confirmar o
 * e-mail antes de pagar. Quem cria a conta já sai daqui logado.
 */

export type StartPurchaseDeps = {
  underRateLimit(): Promise<boolean>;
  productExists(slug: string): Promise<boolean>;
  /** Cria a conta já ativa e entra nela (a sessão vai nos cookies). */
  signUp(args: { email: string; password: string; fullName: string }): Promise<{
    data: {
      user: { id: string; identities?: unknown[] | null } | null;
      session: { access_token: string } | null;
    } | null;
    error: { code?: string; message?: string } | null;
  }>;
  /** Grava o perfil de nascimento da conta nova. Devolve o id, ou `null`. */
  saveProfile(userId: string, birth: BirthProfileInput): Promise<string | null>;
  /**
   * Abre o pedido (preço sempre do banco) e devolve o endereço do pagamento,
   * ou `null` se não deu (aí a pessoa segue pela tela de compra).
   */
  startCheckout(args: {
    userId: string;
    email: string;
    accessToken: string;
    profileId: string;
    slug: string;
  }): Promise<string | null>;
};

const SLUG = /^[a-z0-9][a-z0-9-]{0,60}$/;

export async function runStartPurchase(
  deps: StartPurchaseDeps,
  formData: FormData,
): Promise<{ state: FormState }> {
  const get = (k: string) => formData.get(k);
  const slug = get("product_slug")?.toString() ?? "";

  const account = signUpSchema.safeParse({
    full_name: get("full_name"),
    email: get("email"),
    password: get("password"),
    accepted_terms: get("accepted_terms"),
  });
  // O nome da conta é também o nome de quem nasceu (um campo só na home).
  const birth = birthProfileSchema.safeParse({
    ...birthProfileFromForm(formData),
    name: get("full_name")?.toString() ?? "",
  });

  if (!account.success || !birth.success) {
    const fieldErrors: Record<string, string[]> = {};
    const add = (key: string, messages: string[]) => {
      const list = (fieldErrors[key] ??= []);
      for (const m of messages) if (!list.includes(m)) list.push(m);
    };
    if (!account.success) {
      for (const [k, v] of Object.entries(
        fieldErrorsFrom(account.error).fieldErrors ?? {},
      )) {
        add(k, v);
      }
    }
    if (!birth.success) {
      for (const [k, v] of Object.entries(
        fieldErrorsFrom(birth.error).fieldErrors ?? {},
      )) {
        // O nome é um campo só: o erro do nome de quem nasceu só vale se o da conta não disse o mesmo.
        if (k === "name") {
          if (!fieldErrors.full_name) add("full_name", v);
        } else add(k, v);
      }
    }
    return { state: { fieldErrors } };
  }

  if (!(await deps.underRateLimit())) {
    return {
      state: {
        error: "Muitas tentativas. Aguarde um pouco e tente de novo.",
      },
    };
  }

  if (!SLUG.test(slug) || !(await deps.productExists(slug))) {
    return { state: { error: "Este mapa não está disponível agora." } };
  }

  const { data, error } = await deps.signUp({
    email: account.data.email,
    password: account.data.password,
    fullName: account.data.full_name,
  });

  // E-mail que já tem conta: não grava nada; oferece entrar ou criar nova senha.
  if (isExistingAccount({ data, error })) {
    return { state: { existingAccountEmail: account.data.email } };
  }
  if (error) {
    return {
      state: {
        error:
          error.code === "over_email_send_rate_limit"
            ? "Muitos e-mails enviados em pouco tempo. Aguarde alguns minutos e tente de novo."
            : "Não foi possível criar a conta agora. Tente de novo em instantes.",
      },
    };
  }
  const userId = data?.user?.id;
  if (!userId) {
    return {
      state: {
        error:
          "Não foi possível criar a conta agora. Tente de novo em instantes.",
      },
    };
  }

  const session = data?.session;
  if (!session) {
    // A conta existe, mas não deu para entrar nela automaticamente.
    return {
      state: {
        error:
          "Sua conta foi criada. Entre com o seu e-mail e a senha que acabou de criar para seguir para o pagamento.",
      },
    };
  }

  // Se o perfil não gravar, a compra segue: a tela seguinte pede os dados de novo.
  const profileId = await deps.saveProfile(userId, birth.data);
  const paymentUrl = profileId
    ? await deps.startCheckout({
        userId,
        email: account.data.email,
        accessToken: session.access_token,
        profileId,
        slug,
      })
    : null;

  return {
    state: {
      accountCreated: true,
      redirectTo: paymentUrl ?? purchasePath(slug),
    },
  };
}
