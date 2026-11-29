import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Seta em latão ao lado de um menu em faixa (só no celular e tablet): usada na
 * prévia da home e no leitor do mapa.
 */
export function StripArrow({
  direction,
  label,
  onClick,
  disabled = false,
}: {
  direction: "left" | "right";
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="border-primary text-primary hover:bg-card focus-visible:ring-ring/60 grid size-10 shrink-0 place-items-center rounded-full border outline-none focus-visible:ring-3 disabled:opacity-40 lg:hidden"
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
}
