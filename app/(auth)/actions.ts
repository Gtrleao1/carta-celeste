"use server";

import { createHash } from "node:crypto";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { fieldErrorsFrom, type FormState } from "@/lib/auth/form-state";
import { afterSignInPath, safeNextPath } from "@/lib/auth/redirect";
import { loginRateKeys } from "@/lib/auth/login-limit";
import { isExistingAccount } from "@/lib/auth/signup-result";
import { clientIpFromHeaders, withinRateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  resetRequestSchema,
  signInSchema,
  signUpSchema,
  updatePasswordSchema,
} from "@/lib/auth/schemas";
import { getSiteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

/** Limite de tentativas por IP e por tipo de ação (guardado no Postgres). */
async function underLimit(scope: string, max: number, windowSeconds: number) {
  const ip = clientIpFromHeaders(await headers());
  return withinRateLimit(
    createAdminClient(),
    `${scope}:${ip}`,
    max,
    windowSeconds,
  );
}

export async function signIn(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  // Contra tentativa de adivinhar senhas: limite por IP+conta e por IP.
  const ip = clientIpFromHeaders(await headers());
  const limits = loginRateKeys(ip, parsed.data.email);
  const admin = createAdminClient();
  const allowed =
    (await withinRateLimit(
      admin,
      limits.account.key,
      limits.account.max,
      limits.account.windowSeconds,
    )) &&
    (await withinRateLimit(
      admin,
      limits.ip.key,
      limits.ip.max,
      limits.ip.windowSeconds,
    ));
  if (!allowed) {
    return {
      error:
        "Muitas tentativas de entrada. Aguarde alguns minutos e tente de novo, ou use “Esqueci minha senha”.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        error:
          "Confirme seu e-mail antes de entrar. Enviamos um link para a sua caixa de entrada.",
      };
    }
    // Mensagem única para não revelar se o e-mail tem cadastro.
    return { error: "E-mail ou senha incorretos." };
  }

  // Quem já tinha conta e veio de "Quero meu mapa" cai em Meus mapas.
  redirect(afterSignInPath(formData.get("next")?.toString()));
}

export async function signUp(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = signUpSchema.safeParse({
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    password: formData.get("password"),
    accepted_terms: formData.get("accepted_terms"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  // Como o cadastro revela se um e-mail já tem conta, limita tentativas por IP.
  if (!(await underLimit("cadastro", 10, 3600))) {
    return {
      error: "Muitas tentativas de cadastro. Aguarde um pouco e tente de novo.",
    };
  }

  const supabase = await createClient();
  const siteUrl = await getSiteUrl();
  // O link de confirmação leva a pessoa de volta ao que ela queria fazer
  // (por exemplo, informar os dados de nascimento para o mapa).
  const next = safeNextPath(formData.get("next")?.toString());
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      // O gatilho handle_new_user copia estes metadados para `profiles`.
      data: {
        full_name: parsed.data.full_name,
        accepted_terms_at: new Date().toISOString(),
      },
      emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  // E-mail que já tem conta: o Supabase não envia nada. Avisamos a pessoa e
  // oferecemos entrar ou criar uma nova senha.
  if (isExistingAccount({ data, error })) {
    return { existingAccountEmail: parsed.data.email };
  }

  if (error) {
    return {
      error:
        error.code === "over_email_send_rate_limit"
          ? "Muitos e-mails enviados em pouco tempo. Aguarde alguns minutos e tente de novo."
          : "Não foi possível criar a conta agora. Tente de novo em instantes.",
    };
  }

  // Com confirmação de e-mail ligada, não há sessão até o clique no link.
  if (!data.session) {
    return {
      message: `Quase lá! Enviamos um link de confirmação para ${parsed.data.email}. Abra-o para ativar sua conta (confira também o spam).`,
      pendingEmail: parsed.data.email,
    };
  }

  redirect(next);
}

/**
 * Reenvia o e-mail de confirmação de uma conta recém-criada (e-mail que não
 * chegou ou foi para o spam). A resposta é a mesma exista ou não a conta, para
 * não revelar quem é cliente; o limite por IP e e-mail evita uso como "bomba"
 * de e-mails.
 */
export async function resendConfirmation(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = resetRequestSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  const ip = clientIpFromHeaders(await headers());
  const admin = createAdminClient();
  const hash = createHash("sha256")
    .update(parsed.data.email)
    .digest("hex")
    .slice(0, 24);
  // Poucos reenvios por e-mail (3/h) e por IP (10/h).
  if (
    !(await withinRateLimit(admin, `reenvio:${ip}:${hash}`, 3, 3600)) ||
    !(await withinRateLimit(admin, `reenvio-ip:${ip}`, 10, 3600))
  ) {
    return {
      error:
        "Você já pediu o reenvio algumas vezes. Aguarde um pouco e confira também o spam.",
      pendingEmail: parsed.data.email,
    };
  }

  const supabase = await createClient();
  const siteUrl = await getSiteUrl();
  const next = safeNextPath(formData.get("next")?.toString());
  await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  return {
    message: `Se ${parsed.data.email} tem uma conta aguardando confirmação, enviamos o link de novo. Confira também o spam.`,
    pendingEmail: parsed.data.email,
  };
}

export async function requestPasswordReset(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = resetRequestSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  if (!(await underLimit("recuperar", 10, 3600))) {
    return {
      error: "Muitas tentativas. Aguarde um pouco e tente de novo.",
    };
  }

  const supabase = await createClient();
  const siteUrl = await getSiteUrl();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/callback?next=/redefinir-senha`,
  });

  // Mesma resposta exista ou não o cadastro, para não revelar quem é cliente.
  return {
    message:
      "Se este e-mail tiver cadastro, enviamos um link para criar uma nova senha. Confira também a caixa de spam.",
  };
}

export async function updatePassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = updatePasswordSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return fieldErrorsFrom(parsed.error);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      error:
        "O link expirou ou já foi usado. Peça um novo link para redefinir sua senha.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return {
      error:
        "Não foi possível alterar a senha. Escolha uma senha diferente da atual e tente de novo.",
    };
  }

  redirect("/meus-mapas?senha=alterada");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
