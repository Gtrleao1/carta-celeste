/**
 * Aviso ao responsável quando um mapa pago não sai. Texto puro (sem rede), para
 * testar; o envio fica em `notify.ts`. Nenhum dado do cliente vai no aviso: só o
 * número do pedido, o motivo e o link do painel.
 */
export type OrderProblem =
  /** Desistiu: o pedido está `failed`. */
  | { kind: "failed"; reason: string }
  /** Parou por causa da conta da IA; o pedido segue `generating`. */
  | { kind: "paused"; reason: "sem_credito" | "autenticacao" }
  /** O gerador quebrou com erro inesperado; a retomada tenta de novo. */
  | { kind: "crashed" };

export function describeProblem(problem: OrderProblem): {
  title: string;
  detail: string;
  action: string;
} {
  if (problem.kind === "paused") {
    const noCredit = problem.reason === "sem_credito";
    return {
      title: noCredit
        ? "Mapas parados: o saldo da IA acabou"
        : "Mapas parados: a chave da IA foi recusada",
      detail: noCredit
        ? "A conta da Anthropic está sem créditos, e nenhum mapa novo é escrito enquanto isso."
        : "A Anthropic recusou a chave (ANTHROPIC_API_KEY), e nenhum mapa novo é escrito enquanto isso.",
      action: noCredit
        ? "Recarregue os créditos na Anthropic e use Reprocessar no pedido."
        : "Confira a chave na Vercel, publique de novo e use Reprocessar no pedido.",
    };
  }
  if (problem.kind === "crashed") {
    return {
      title: "Erro ao gerar um mapa",
      detail: "O gerador parou com um erro inesperado.",
      action:
        "Ele tenta de novo sozinho. Se este aviso se repetir, veja o log na Vercel e use Reprocessar.",
    };
  }

  const section = /^secao_(.+)_falhou_(.+)$/.exec(problem.reason);
  const detail = section
    ? `A parte "${section[1]}" não pôde ser escrita depois de várias tentativas (${section[2]}).`
    : problem.reason === "produto_sem_secoes"
      ? "O produto do pedido está sem partes configuradas."
      : problem.reason === "perfil_de_nascimento_ausente"
        ? "Os dados de nascimento do pedido não foram encontrados."
        : `Motivo registrado: ${problem.reason}.`;
  return {
    title: "Um mapa pago falhou",
    detail,
    action: "Abra o pedido e use Reprocessar.",
  };
}

/** Quantos avisos iguais por hora: um por pedido; da conta da IA, um só. */
export function alertKey(orderId: string, problem: OrderProblem): string {
  return problem.kind === "paused"
    ? `alerta:paused:${problem.reason}`
    : `alerta:${problem.kind}:${orderId}`;
}
