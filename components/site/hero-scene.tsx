/**
 * Cenário atrás da abertura da home (novo visual): só céu da noite em
 * degradê, sem imagens (sem mar, folhagem nem embarcações, pedido do dono).
 * É enfeite (`aria-hidden`), sem cálculo nem JavaScript. O texto fica sobre um
 * véu escuro para manter o contraste AA. Só aparece no tema escuro (no claro o
 * texto ficaria sobre fundo escuro).
 */
export function HeroScene() {
  return (
    <div
      aria-hidden="true"
      className="kv-scene pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden bg-[#0b0f2e] dark:block"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_68%_38%,#1b2368_0,#121846_45%,#0b0f2e_100%)]" />
      <div className="absolute inset-x-0 bottom-[30%] h-[24%] bg-[radial-gradient(ellipse_60%_100%_at_64%_100%,rgb(233_194_122/0.3),transparent_70%)]" />
      {/* Véu: o texto fica sobre a parte mais escura. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_15_46/0.74)_0,rgb(11_15_46/0.5)_50%,rgb(11_15_46/0.1)_100%)] md:bg-[linear-gradient(90deg,rgb(11_15_46/0.84)_0,rgb(11_15_46/0.62)_32%,rgb(11_15_46/0.12)_60%,transparent_80%)]" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#0e1230]" />
    </div>
  );
}
