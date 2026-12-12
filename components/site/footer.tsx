import Link from "next/link";

import { AnchorLink } from "@/components/site/anchor-link";
import { CookiePreferencesButton } from "@/components/tracking/cookie-preferences-button";
import { DISCLAIMER, SITE } from "@/lib/site-config";

export function SiteFooter({
  cookieButton = true,
}: {
  /** Desligado onde não há o aviso de cookies (área da conta). */
  cookieButton?: boolean;
}) {
  return (
    <footer className="no-print border-border/60 mt-auto border-t">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 text-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-heading text-primary text-xl font-semibold">
            {SITE.name}
          </p>
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-2">
            <AnchorLink href="/#mapas" className="hover:underline">
              Seu mapa
            </AnchorLink>
            <Link href="/blog" className="hover:underline">
              Blog
            </Link>
            <Link href="/termos" className="hover:underline">
              Termos de Uso
            </Link>
            <Link href="/privacidade" className="hover:underline">
              Política de Privacidade
            </Link>
            {cookieButton && <CookiePreferencesButton />}
          </nav>
        </div>
        {SITE.contactEmail && (
          <p>
            Dúvidas, suporte ou pedidos sobre seus dados:{" "}
            <a
              href={`mailto:${SITE.contactEmail}`}
              className="text-primary underline underline-offset-4"
            >
              {SITE.contactEmail}
            </a>
          </p>
        )}
        <p className="text-muted-foreground max-w-3xl">{DISCLAIMER}</p>
        <div className="text-muted-foreground grid gap-1">
          <p>
            © {new Date().getFullYear()} {SITE.name}. Todos os direitos
            reservados.
          </p>
          {/* Identificação do fornecedor, exigida no comércio eletrônico. */}
          {SITE.legalName && SITE.cnpj && (
            <p>
              Um produto de {SITE.legalName}, CNPJ {SITE.cnpj}.
              {SITE.address && ` ${SITE.address}.`}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
