import { describe, expect, it } from "vitest";

import { firstStepErrors, hasFirstStepError } from "./first-step";

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(values)) data.set(k, v);
  return data;
};

const complete = {
  full_name: "Pessoa de Teste",
  birth_date: "2020-12-08",
  birth_time: "18:30",
  city_mode: "db",
  city_id: "1",
};

describe("primeiro passo do formulário da home", () => {
  it("aceita nome, data, hora e cidade preenchidos", () => {
    expect(firstStepErrors(form(complete))).toEqual({});
  });

  it("aponta cada campo vazio", () => {
    expect(Object.keys(firstStepErrors(form({ city_mode: "db" })))).toEqual([
      "full_name",
      "birth_date",
      "birth_time",
      "city",
    ]);
  });

  it("não pede e-mail nem senha neste passo", () => {
    const errors = firstStepErrors(form(complete));
    expect(errors.email).toBeUndefined();
    expect(errors.password).toBeUndefined();
  });

  it("exige todos os campos da cidade manual", () => {
    const manual = {
      ...complete,
      city_mode: "manual",
      manual_name: "Vila Teste",
      manual_latitude: "-22,91",
      manual_longitude: "",
      manual_timezone: "America/Sao_Paulo",
    };
    expect(firstStepErrors(form(manual)).city).toHaveLength(1);
    expect(
      firstStepErrors(form({ ...manual, manual_longitude: "-47,06" })),
    ).toEqual({});
  });

  it("reconhece erro do servidor que pede para voltar", () => {
    expect(hasFirstStepError({ city: ["x"] })).toBe(true);
    expect(hasFirstStepError({ email: ["x"] })).toBe(false);
    expect(hasFirstStepError(undefined)).toBe(false);
  });
});
