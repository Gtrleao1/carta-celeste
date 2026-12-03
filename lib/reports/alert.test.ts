import { describe, expect, it } from "vitest";

import { adminAlertEmail } from "@/lib/email/templates";

import { alertKey, describeProblem } from "./alert";

const ORDER = "6f0c2b0e-3b0a-4f6e-9a55-0a1f5a1c2d3e";

describe("aviso de mapa que não saiu", () => {
  it("explica cada motivo em português", () => {
    expect(
      describeProblem({ kind: "failed", reason: "secao_sol_falhou_timeout" })
        .detail,
    ).toContain('A parte "sol"');
    expect(
      describeProblem({ kind: "paused", reason: "sem_credito" }).title,
    ).toContain("saldo");
    expect(describeProblem({ kind: "crashed" }).action).toContain("log");
  });

  it("falta de saldo vale um aviso só, não um por pedido", () => {
    const paused = { kind: "paused", reason: "sem_credito" } as const;
    expect(alertKey(ORDER, paused)).toBe(alertKey("outro", paused));
    expect(alertKey(ORDER, { kind: "crashed" })).not.toBe(
      alertKey("outro", { kind: "crashed" }),
    );
  });

  it("o e-mail leva o número do pedido e o link do painel", () => {
    const mail = adminAlertEmail({
      orderId: ORDER,
      adminUrl: `https://exemplo.test/admin/pedidos/${ORDER}`,
      ...describeProblem({ kind: "failed", reason: "produto_sem_secoes" }),
    });
    expect(mail.subject).toContain("Um mapa pago falhou");
    expect(mail.text).toContain(`/admin/pedidos/${ORDER}`);
    expect(mail.html).toContain(ORDER.slice(0, 8));
  });
});
