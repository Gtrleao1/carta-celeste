/**
 * Conferência do primeiro passo do formulário da home no computador (nome,
 * data, hora e cidade): só vê se tudo foi preenchido antes de mostrar o e-mail
 * e a senha. A validação de verdade continua no servidor (`runStartPurchase`).
 * Sem Zod de propósito: roda no navegador.
 */

/** Campos (chaves de erro) que ficam no primeiro passo. */
export const FIRST_STEP_FIELDS = [
  "full_name",
  "birth_date",
  "birth_time",
  "city",
] as const;

export function firstStepErrors(form: FormData): Record<string, string[]> {
  const get = (k: string) => form.get(k)?.toString().trim() ?? "";
  const errors: Record<string, string[]> = {};

  if (get("full_name").length < 2) {
    errors.full_name = ["Informe seu nome completo."];
  }
  if (!get("birth_date")) {
    errors.birth_date = ["Informe a data de nascimento."];
  }
  if (!get("birth_time")) {
    errors.birth_time = ["Informe a hora de nascimento."];
  }
  if (get("city_mode") === "manual") {
    const filled =
      get("manual_name").length >= 2 &&
      get("manual_latitude") &&
      get("manual_longitude") &&
      get("manual_timezone");
    if (!filled) {
      errors.city = [
        "Preencha o nome da cidade, a latitude, a longitude e o fuso horário.",
      ];
    }
  } else if (!get("city_id")) {
    errors.city = ["Escolha a cidade na lista."];
  }

  return errors;
}

/** O servidor recusou algum campo do primeiro passo? */
export function hasFirstStepError(
  fieldErrors: Record<string, string[]> | undefined,
): boolean {
  return FIRST_STEP_FIELDS.some((key) => fieldErrors?.[key]?.length);
}
