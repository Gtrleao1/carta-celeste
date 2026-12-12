"use client";

import { StatusScreen } from "@mercadopago/sdk-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useMercadoPago } from "@/components/checkout/use-mercado-pago";
import { TrackPurchase } from "@/components/tracking/track-view";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  isOfflinePayment,
  isWaiting,
  orderView,
  pollLimitMs,
  progressPercent,
  shouldKeepPolling,
  type OrderView,
} from "@/lib/orders/view";

const POLL_MS = 3000;

const COPY: Record<OrderView, { title: string; text: string }> = {
  confirming: {
    title: "Confirmando o seu pagamento…",
    text: "Isso costuma levar alguns segundos. Você pode ficar nesta página.",
  },
  in_review: {
    title: "Pagamento em análise",
    text: "O Mercado Pago ainda está processando o pagamento. Pix e cartão costumam confirmar em instantes; o boleto pode levar até alguns dias úteis. Assim que for aprovado, o seu mapa começa a ser preparado.",
  },
  approved: {
    title: "Pagamento aprovado!",
    text: "Estamos calculando o seu céu e escrevendo o seu mapa astral. Leva até 5 minutos, e você recebe um e-mail quando estiver pronto.",
  },
  ready: {
    title: "Seu mapa está pronto!",
    text: "O seu mapa astral foi escrito e já está disponível em Meus mapas. Você pode ler no celular ou no computador e também salvar em PDF.",
  },
  preparing_failed: {
    title: "Estamos finalizando seu mapa",
    text: "O seu pagamento foi aprovado e o seu mapa astral está em preparo. Se demorar mais do que o esperado, a nossa equipe já foi avisada.",
  },
  declined: {
    title: "Pagamento recusado",
    text: "O Mercado Pago não aprovou este pagamento. Você pode tentar de novo com outro cartão ou outra forma de pagamento.",
  },
  refunded: {
    title: "Pagamento reembolsado",
    text: "Este pedido foi reembolsado.",
  },
  cancelled: {
    title: "Pedido cancelado",
    text: "Este pedido foi cancelado. Você pode fazer um novo pedido quando quiser.",
  },
};

/**
 * Pix e boleto aguardando pagamento: o próprio Mercado Pago mostra o QR code,
 * o "copia e cola" ou o link do boleto, sem tirar a pessoa do site.
 */
function PendingPayment({
  paymentId,
  publicKey,
}: {
  paymentId: string;
  publicKey: string;
}) {
  const { resolvedTheme } = useTheme();
  const ready = useMercadoPago(publicKey);
  if (!ready) return null;
  return (
    <StatusScreen
      key={resolvedTheme}
      initialization={{ paymentId }}
      customization={{
        visual: {
          style: { theme: resolvedTheme === "light" ? "default" : "dark" },
        },
      }}
    />
  );
}

export function OrderStatus({
  orderId,
  productName,
  productSlug,
  initialStatus,
  initialMpStatus,
  paymentId = null,
  paymentType = null,
  publicKey = null,
  purchase = null,
}: {
  orderId: string;
  productName: string;
  productSlug: string;
  initialStatus: string;
  initialMpStatus: string | null;
  /** Último pagamento criado no site (Payment Brick). */
  paymentId?: string | null;
  paymentType?: string | null;
  publicKey?: string | null;
  /** Dados da compra para avisar as plataformas quando ela for confirmada. */
  purchase?: {
    value: number;
    item: { item_id: string; item_name: string; price: number };
  } | null;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [mpStatus, setMpStatus] = useState(initialMpStatus);
  const [progress, setProgress] = useState<{ done: number; total: number }>();
  const [gaveUp, setGaveUp] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  const view = orderView(status, mpStatus);
  const polling = shouldKeepPolling(view);
  const limitMs = pollLimitMs(view, paymentType);

  // Consulta o banco já ao abrir e depois a cada 3 s (2 min na confirmação, 10 min
  // enquanto o mapa astral é escrito). Segue consultando mesmo mostrando "recusado":
  // o banco pode guardar uma recusa antiga enquanto uma nova tentativa já foi
  // aprovada no Mercado Pago.
  useEffect(() => {
    if (!polling) return;
    let stopped = false;
    const startedAt = Date.now();

    async function tick() {
      try {
        const res = await fetch(`/api/pedidos/${orderId}/status`, {
          cache: "no-store",
        });
        if (!res.ok || stopped) return;
        const data = (await res.json()) as {
          status: string;
          mpStatus: string | null;
          sectionsDone?: number;
          sectionsTotal?: number;
        };
        setStatus(data.status);
        setMpStatus(data.mpStatus);
        if (data.sectionsTotal) {
          setProgress({
            done: data.sectionsDone ?? 0,
            total: data.sectionsTotal,
          });
        }
      } catch {
        // sem rede por um instante: tenta de novo na próxima rodada
      }
    }

    void tick();
    const timer = setInterval(() => {
      if (Date.now() - startedAt > limitMs) {
        clearInterval(timer);
        setGaveUp(true);
        return;
      }
      void tick();
    }, POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [orderId, polling, limitMs]);

  async function retry() {
    setRetrying(true);
    setRetryError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setRetryError(data.error ?? "Não foi possível tentar de novo agora.");
        setRetrying(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setRetryError("Sem conexão com o servidor. Tente de novo.");
      setRetrying(false);
    }
  }

  const copy = COPY[view];
  const stillWaiting = isWaiting(view) && gaveUp;
  const percent =
    view === "approved" && progress
      ? progressPercent(progress.done, progress.total)
      : null;

  return (
    <div className="grid gap-6">
      <div role="status" aria-live="polite" className="grid gap-2">
        <h2 className="text-4xl font-semibold">
          {stillWaiting ? "Ainda estamos confirmando" : copy.title}
        </h2>
        <p className="text-muted-foreground text-lg leading-relaxed">
          {stillWaiting
            ? "A confirmação está demorando mais do que o normal. Não precisa pagar de novo: assim que o Mercado Pago confirmar, o seu mapa começa a ser preparado e você recebe um e-mail."
            : copy.text}
        </p>
        <p className="text-muted-foreground text-sm">{productName}</p>
      </div>

      {purchase &&
        (view === "approved" ||
          view === "ready" ||
          view === "preparing_failed") && (
          <TrackPurchase
            orderId={orderId}
            value={purchase.value}
            item={purchase.item}
          />
        )}

      {view === "in_review" &&
        isOfflinePayment(paymentType) &&
        paymentId &&
        publicKey && (
          <PendingPayment paymentId={paymentId} publicKey={publicKey} />
        )}

      {isWaiting(view) && !gaveUp && (
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <span
            aria-hidden="true"
            className="border-primary size-4 animate-spin rounded-full border-2 border-t-transparent motion-reduce:animate-none"
          />
          Atualizando automaticamente…
        </p>
      )}

      {percent !== null && progress && (
        <div className="grid gap-2">
          <div
            role="progressbar"
            aria-label="Progresso do mapa astral"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="bg-muted h-2 w-full overflow-hidden rounded-full"
          >
            <div
              className="bg-primary h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="text-muted-foreground text-sm">
            {progress.done} de {progress.total} partes escritas
          </p>
        </div>
      )}

      {retryError && (
        <Alert variant="destructive">
          <AlertDescription>{retryError}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap gap-3">
        {(view === "declined" || stillWaiting) && (
          <Button
            type="button"
            size="lg"
            className="h-12 text-base"
            disabled={retrying}
            onClick={retry}
          >
            {retrying ? "Abrindo o pagamento…" : "Tentar de novo"}
          </Button>
        )}
        {view === "ready" && (
          <Link
            href={`/meus-mapas/${orderId}`}
            className={buttonVariants({ size: "lg" }) + " h-12 text-base"}
          >
            Ler meu mapa
          </Link>
        )}
        {(view === "cancelled" || view === "refunded") && (
          <Link
            href={`/comprar/${productSlug}`}
            className={buttonVariants({ size: "lg" }) + " h-12 text-base"}
          >
            Pedir o mapa de novo
          </Link>
        )}
        <Link
          href={view === "ready" ? "/meus-mapas" : "/conta"}
          className={
            buttonVariants({ size: "lg", variant: "outline" }) +
            " h-12 text-base"
          }
        >
          {view === "ready" ? "Meus mapas" : "Minha conta"}
        </Link>
      </div>
    </div>
  );
}
