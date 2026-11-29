"use client";

import { useState } from "react";

import { Field } from "@/components/auth/form-parts";
import {
  BirthDateField,
  BirthTimeField,
} from "@/components/checkout/birth-date-time";
import { CityPicker } from "@/components/checkout/city-picker";
import type { FormState } from "@/lib/auth/form-state";

/** Fusos IANA para sugerir no campo manual (o navegador conhece a lista). */
function timeZoneOptions(): string[] {
  try {
    return (
      Intl as unknown as { supportedValuesOf: (k: string) => string[] }
    ).supportedValuesOf("timeZone");
  } catch {
    return ["America/Sao_Paulo", "America/Manaus", "America/Fortaleza", "UTC"];
  }
}

/**
 * Campos dos dados de nascimento (data, hora e cidade, com busca ou manual). A
 * hora é obrigatória (decisão do dono). Usados na tela de compra (`BirthProfileForm`) e no
 * formulário da home. Os nomes dos campos são os que `birthProfileFromForm`
 * lê; o nome de quem nasceu fica por conta do formulário que usa este bloco.
 */
export function BirthFields({
  state,
  autofillBirthday = false,
}: {
  state: FormState;
  /** A data é a da própria pessoa que preenche (formulário da home e cadastro). */
  autofillBirthday?: boolean;
}) {
  const [manual, setManual] = useState(false);
  const cityError = state.fieldErrors?.city?.join(" ");

  return (
    <>
      <BirthDateField state={state} autofillBirthday={autofillBirthday} />
      <BirthTimeField state={state} />

      {manual ? (
        <fieldset className="border-border grid gap-4 rounded-lg border p-4">
          <legend className="px-1 text-sm font-medium">
            Local de nascimento (manual)
          </legend>
          <input type="hidden" name="city_mode" value="manual" />
          <Field
            name="manual_name"
            label="Nome da cidade"
            required
            state={state}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              name="manual_latitude"
              label="Latitude"
              inputMode="decimal"
              placeholder="-22,91"
              hint="Em graus decimais. Sul é negativo."
              required
              state={state}
            />
            <Field
              name="manual_longitude"
              label="Longitude"
              inputMode="decimal"
              placeholder="-47,06"
              hint="Em graus decimais. Oeste é negativo."
              required
              state={state}
            />
          </div>
          <Field
            name="manual_timezone"
            label="Fuso horário"
            list="fusos-horarios"
            placeholder="America/Sao_Paulo"
            defaultValue="America/Sao_Paulo"
            required
            state={state}
          />
          <datalist id="fusos-horarios">
            {timeZoneOptions().map((tz) => (
              <option key={tz} value={tz} />
            ))}
          </datalist>
          {cityError && (
            <p role="alert" className="text-destructive text-sm">
              {cityError}
            </p>
          )}
          <button
            type="button"
            onClick={() => setManual(false)}
            className="text-muted-foreground hover:text-foreground w-fit text-sm underline underline-offset-4"
          >
            Voltar para a busca de cidade
          </button>
        </fieldset>
      ) : (
        <CityPicker error={cityError} onManual={() => setManual(true)} />
      )}
    </>
  );
}
