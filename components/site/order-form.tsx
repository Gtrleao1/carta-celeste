"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";

import { startPurchase } from "@/app/(site)/actions";
import { ExistingAccountNotice } from "@/components/auth/existing-account-notice";
import { Field, FormMessage, SubmitButton } from "@/components/auth/form-parts";
import { BirthFields } from "@/components/checkout/birth-fields";
import { ConfirmEmailNotice } from "@/components/auth/confirm-email-notice";
import { useTrackSignUp } from "@/components/tracking/track-sign-up";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/auth/form-state";
import { firstStepErrors, hasFirstStepError } from "@/lib/checkout/first-step";
import { purchasePath } from "@/lib/checkout/purchase-path";
import { CTA_LABEL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

// Mesmo corte do `lg:` do Tailwind: os dois passos só existem no computador.
const DESKTOP = "(min-width: 1024px)";

/** O que a pessoa preencheu no primeiro passo, para conferir no segundo. */
function summaryOf(form: HTMLFormElement, data: FormData): string[] {
  const get = (k: string) => data.get(k)?.toString().trim() ?? "";
  const [year, month, day] = get("birth_date").split("-");
  const city =
    get("city_mode") === "manual"
      ? get("manual_name")
      : (form.querySelector<HTMLInputElement>('[role="combobox"]')?.value ??
        "");
  return [
    get("full_name"),
    `${day}/${month}/${year}, às ${get("birth_time")}`,
    city,
  ];
}

/**
 * O formulário em si (nome, nascimento, e-mail, senha e termos). Carregado sob
 * demanda por `HomeOrderForm`, quando chega perto da tela.
 *
 * `stepped` (home, decisão do dono): **só no computador** o quadro mostra
 * primeiro nome e nascimento, e depois e-mail, senha e termos, para a seção
 * caber em uma tela. No celular segue tudo junto. É um formulário só: os campos
 * ficam montados (só escondidos) e nada é enviado antes do último botão.
 */
export function OrderForm({
  slug,
  stepped = false,
}: {
  slug: string;
  stepped?: boolean;
}) {
  const [state, action] = useActionState<FormState, FormData>(
    startPurchase,
    {},
  );
  const form = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [summary, setSummary] = useState<string[]>([]);
  const [stepErrors, setStepErrors] = useState<Record<string, string[]>>();

  // Nova resposta do servidor: se recusou nome ou nascimento, volta ao passo 1.
  const [seenState, setSeenState] = useState(state);
  if (seenState !== state) {
    setSeenState(state);
    setStepErrors(undefined);
    if (hasFirstStepError(state.fieldErrors)) setStep(1);
  }

  // Ao trocar de passo pelo botão, o foco vai para o primeiro campo dele.
  const focusNext = useRef<string>(null);
  useEffect(() => {
    if (!focusNext.current) return;
    document.getElementById(focusNext.current)?.focus({ preventScroll: true });
    focusNext.current = null;
  }, [step]);

  function advance() {
    if (!form.current) return;
    const data = new FormData(form.current);
    const errors = firstStepErrors(data);
    if (Object.keys(errors).length) {
      setStepErrors(errors);
      return;
    }
    setStepErrors(undefined);
    setSummary(summaryOf(form.current, data));
    focusNext.current = "email";
    setStep(2);
  }

  const firstState = stepErrors ? { ...state, fieldErrors: stepErrors } : state;
  // Controlado: o React 19 reseta o formulário após o envio, o que desmarcaria o aceite.
  const [accepted, setAccepted] = useState(false);
  const termsError = state.fieldErrors?.accepted_terms;

  // Aviso de confirmar o e-mail (hoje a compra não pede mais; fica como reserva):
  // toma o lugar do formulário (que
  // continua montado, só escondido, para "Corrigir o e-mail" não perder o que
  // a pessoa digitou). Uma nova resposta do servidor volta a mostrar o formulário.
  const [editedFor, setEditedFor] = useState<FormState | null>(null);
  const showNotice = Boolean(state.pendingEmail) && editedFor !== state;
  useTrackSignUp(Boolean(state.pendingEmail || state.accountCreated));

  // Conta criada e já logada: segue direto para o pagamento. O formulário some
  // para ninguém enviar de novo enquanto a próxima tela carrega.
  const router = useRouter();
  const leaving = Boolean(state.redirectTo);
  useEffect(() => {
    const to = state.redirectTo;
    if (!to) return;
    if (to.startsWith("/")) router.push(to);
    else window.location.assign(to);
  }, [state.redirectTo, router]);

  return (
    <div className="grid gap-4">
      {leaving && (
        <p
          role="status"
          className="bg-card border-border rounded-xl border p-5 text-base"
        >
          Conta criada! Abrindo o pagamento…
        </p>
      )}
      {showNotice && state.pendingEmail && (
        <ConfirmEmailNotice
          email={state.pendingEmail}
          next={purchasePath(slug)}
          message={state.message ?? ""}
          onEdit={() => setEditedFor(state)}
        />
      )}
      {state.existingAccountEmail && !showNotice && (
        <ExistingAccountNotice
          email={state.existingAccountEmail}
          next={purchasePath(slug)}
        />
      )}
      <form
        ref={form}
        action={action}
        // Enter no passo 1 avança em vez de enviar o formulário pela metade.
        onSubmit={(e) => {
          if (stepped && step === 1 && window.matchMedia(DESKTOP).matches) {
            e.preventDefault();
            advance();
          }
        }}
        className={cn(
          showNotice || leaving ? "hidden" : "grid gap-4",
          stepped && "lg:gap-3",
        )}
        noValidate
      >
        <input type="hidden" name="product_slug" value={slug} />

        <div
          className={cn(
            "grid gap-4",
            // Campos um pouco mais baixos para o quadro caber na tela.
            stepped &&
              "lg:gap-3 lg:[&_[aria-live]]:min-h-0 lg:[&_input]:h-10 lg:[&_select]:h-10",
            stepped && step === 2 && "lg:hidden",
          )}
        >
          <Field
            name="full_name"
            label="Seu nome completo"
            autoComplete="name"
            required
            state={firstState}
          />
          <BirthFields state={firstState} autofillBirthday />
        </div>

        {stepped && step === 1 && (
          <div className="hidden gap-2 lg:grid">
            <Button
              type="button"
              size="lg"
              onClick={advance}
              className="h-11 w-full text-base"
            >
              {CTA_LABEL}
            </Button>
            <p className="text-muted-foreground text-center text-xs">
              A seguir: e-mail e senha. Já tem conta? <SignInLink slug={slug} />
            </p>
          </div>
        )}

        <div
          className={cn(
            "grid gap-4",
            stepped && "lg:gap-3",
            stepped && step === 1 && "lg:hidden",
          )}
        >
          {stepped && (
            <div className="border-border hidden items-start justify-between gap-3 rounded-lg border p-3 text-sm lg:flex">
              <p className="min-w-0 break-words">
                {summary.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
              <button
                type="button"
                onClick={() => {
                  focusNext.current = "full_name";
                  setStep(1);
                }}
                className="text-muted-foreground hover:text-foreground shrink-0 underline underline-offset-4"
              >
                Corrigir
              </button>
            </div>
          )}
          <Field
            name="email"
            label="E-mail"
            type="email"
            autoComplete="email"
            inputMode="email"
            hint="Confira se está certo: é para este e-mail que enviamos a confirmação do pagamento e o aviso de que o seu mapa está pronto."
            required
            state={state}
          />
          <Field
            name="password"
            label="Crie uma senha"
            type="password"
            autoComplete="new-password"
            hint="Use pelo menos 8 caracteres."
            required
            state={state}
          />

          <div className="grid gap-1.5">
            <label className="flex items-start gap-3 text-sm leading-snug">
              <input
                type="checkbox"
                name="accepted_terms"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                required
                aria-invalid={termsError ? true : undefined}
                aria-describedby={
                  termsError ? "accepted_terms-error" : undefined
                }
                className="mt-0.5 size-5 shrink-0 accent-current"
              />
              <span>
                Li e aceito os{" "}
                <Link href="/termos" className="underline underline-offset-4">
                  Termos de Uso
                </Link>{" "}
                e a{" "}
                <Link
                  href="/privacidade"
                  className="underline underline-offset-4"
                >
                  Política de Privacidade
                </Link>
                .
              </span>
            </label>
            {termsError && (
              <p id="accepted_terms-error" className="text-destructive text-sm">
                {termsError.join(" ")}
              </p>
            )}
          </div>

          <FormMessage state={state} />
          <p className="text-muted-foreground text-xs">
            Usamos seus dados de nascimento só para calcular o seu mapa. Você
            pode apagar tudo quando quiser, em Minha conta.
          </p>
          <SubmitButton pendingText="Criando sua conta…">
            {stepped ? (
              <>
                <span className="lg:hidden">{CTA_LABEL}</span>
                <span className="hidden lg:inline">
                  Criar conta e continuar
                </span>
              </>
            ) : (
              CTA_LABEL
            )}
          </SubmitButton>
          <p className="text-muted-foreground text-center text-xs">
            Na próxima tela você paga com cartão, Pix ou boleto. Já tem conta?{" "}
            <SignInLink slug={slug} />
          </p>
        </div>
      </form>
    </div>
  );
}

function SignInLink({ slug }: { slug: string }) {
  return (
    <Link
      href={`/entrar?next=${encodeURIComponent(`/comprar/${slug}`)}`}
      className="text-foreground underline underline-offset-4"
    >
      Entrar
    </Link>
  );
}
