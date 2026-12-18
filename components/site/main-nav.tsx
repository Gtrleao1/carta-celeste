"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { AnchorLink } from "@/components/site/anchor-link";
import { AuthLink } from "@/components/site/auth-link";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { useLoggedIn } from "@/components/site/use-logged-in";
import { buttonVariants } from "@/components/ui/button";

const linkClass =
  "text-muted-foreground hover:text-foreground rounded-md px-3 py-2 text-sm";

type Item = { href: string; label: string; button?: boolean; section?: string };

const BLOG: Item = { href: "/blog", label: "Blog", section: "/blog" };
/** Dentro do blog, o item "Blog" não leva a lugar nenhum: vira "Home". */
const HOME: Item = { href: "/", label: "Home" };

/** Visitante: o menu vende. */
const VISITOR: Item[] = [
  { href: "/#mapas", label: "Receber minha carta", button: true },
  BLOG,
];

/** Cliente com sessão: o menu serve à leitura; comprar de novo é "Novo mapa". */
const CUSTOMER: Item[] = [
  { href: "/meus-mapas", label: "Meus mapas", section: "/meus-mapas" },
  BLOG,
  { href: "/comprar", label: "Novo mapa", button: true },
];

/**
 * Menu do site. Muda com a sessão (ver `VISITOR` e `CUSTOMER`) e termina em
 * "Entrar" ou "Minha conta". No celular tudo fica num painel aberto pelo botão
 * de três traços (decisão do dono).
 */
export function MainNav() {
  const pathname = usePathname();
  const logged = useLoggedIn();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Fecha o painel ao trocar de página e ao apertar Esc.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    // Trocar de página fecha o painel.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  // O botão do visitante leva sempre ao formulário da home, nunca à tela de
  // entrar (`/comprar` é área protegida).
  const inBlog = pathname === "/blog" || pathname.startsWith("/blog/");
  const items = (logged ? CUSTOMER : VISITOR).map((item) =>
    inBlog && item === BLOG ? HOME : item,
  );
  const isCurrent = (item: Item) =>
    !!item.section &&
    (pathname === item.section || pathname.startsWith(`${item.section}/`));

  return (
    <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
      {/* Telas médias e grandes */}
      <div className="hidden items-center gap-1 md:flex">
        {items.map((item) => (
          <AnchorLink
            key={item.label}
            href={item.href}
            aria-current={isCurrent(item) ? "page" : undefined}
            className={
              item.button
                ? buttonVariants({ size: "lg" }) + " h-10"
                : `${linkClass} ${isCurrent(item) ? "text-foreground font-medium" : ""}`
            }
          >
            {item.label}
          </AnchorLink>
        ))}
        <AuthLink />
      </div>

      <ThemeToggle />

      {/* Celular */}
      <button
        type="button"
        className="border-border hover:bg-muted focus-visible:ring-ring/60 grid size-11 place-items-center rounded-lg border outline-none focus-visible:ring-3 md:hidden"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        aria-expanded={open}
        aria-controls="menu-movel"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? (
          <X aria-hidden="true" className="size-6" />
        ) : (
          <Menu aria-hidden="true" className="size-6" />
        )}
      </button>

      {open && (
        <div
          id="menu-movel"
          className="bg-background border-border absolute inset-x-0 top-16 z-40 grid max-h-[calc(100dvh-4rem)] gap-2 overflow-y-auto border-b px-4 py-4 shadow-lg md:hidden"
        >
          {items.map((item) => (
            <AnchorLink
              key={item.label}
              href={item.href}
              onClick={close}
              aria-current={isCurrent(item) ? "page" : undefined}
              className={
                item.button
                  ? buttonVariants({ size: "lg" }) + " h-12 text-base"
                  : "hover:bg-muted rounded-lg px-3 py-3 text-lg"
              }
            >
              {item.label}
            </AnchorLink>
          ))}
          <AuthLink className="h-12 text-base" onNavigate={close} stacked />
        </div>
      )}
    </nav>
  );
}
