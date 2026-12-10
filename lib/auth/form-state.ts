import type { z } from "zod";

export type FormState = {
  /** Erro geral do formulário. */
  error?: string;
  /** Mensagem de sucesso. */
  message?: string;
  /** Erros por campo. */
  fieldErrors?: Record<string, string[]>;
  /** No cadastro: o e-mail informado já tem conta (usado para oferecer nova senha). */
  existingAccountEmail?: string;
  /** No cadastro: conta criada, falta confirmar o e-mail (permite reenviar ou corrigir). */
  pendingEmail?: string;
  /** Na compra pela home: conta criada e já logada; o navegador segue para cá. */
  redirectTo?: string;
  /** A conta foi criada agora (para avisar Meta e Google, sem dados da pessoa). */
  accountCreated?: boolean;
};

/** Converte os erros do Zod em erros por campo. */
export function fieldErrorsFrom(error: z.ZodError): FormState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return { fieldErrors };
}
