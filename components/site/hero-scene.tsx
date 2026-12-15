/* eslint-disable @next/next/no-img-element -- arquivos já no tamanho em que aparecem (public/kv/web); sem hidratação extra */
/**
 * Cenário pintado atrás da abertura da home (novo visual): céu da noite, mar
 * em duas faixas, caravela balançando e folhagem nas laterais. É só enfeite
 * (`aria-hidden`), sem cálculo nem JavaScript: o balanço é CSS em poucos
 * elementos e para com "reduzir movimento". O texto fica sobre um véu escuro
 * para manter o contraste AA.
 *
 * Peso: as imagens são as versões de `public/kv/web` (gere com
 * `node scripts/build-kv-web.mjs`), no tamanho em que aparecem; o celular
 * baixa o mar menor (`mar-m`). Orçamento da abertura: ~110 KB de imagens.
 * Só aparece no tema escuro (no claro o texto ficaria sobre fundo escuro).
 */
export function HeroScene() {
  return (
    <div
      aria-hidden="true"
      className="kv-scene pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden bg-[#0b0f2e] dark:block"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_68%_38%,#1b2368_0,#121846_45%,#0b0f2e_100%)]" />
      <div className="absolute inset-x-0 bottom-[30%] h-[24%] bg-[radial-gradient(ellipse_60%_100%_at_64%_100%,rgb(233_194_122/0.3),transparent_70%)]" />
      <div className="kv-sea-a kv-mar kv-mar-fade-a absolute -inset-x-[2%] bottom-0 h-[26%] bg-cover bg-center bg-no-repeat md:h-[40%]" />
      <img
        src="/kv/web/caravela.webp"
        alt=""
        decoding="async"
        width="340"
        height="261"
        className="kv-ship absolute bottom-[6%] left-[4%] h-auto w-[104px] md:bottom-[10%] md:left-[40.5%] md:w-[clamp(120px,12vw,190px)]"
      />
      <div className="kv-sea-b kv-mar absolute inset-x-0 bottom-0 h-[14%] [mask-image:linear-gradient(to_bottom,transparent_0,#000_70%)] opacity-90 md:h-[22%]" />
      {/* Véu: o texto fica sobre a parte mais escura. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_15_46/0.74)_0,rgb(11_15_46/0.5)_50%,rgb(11_15_46/0.1)_100%)] md:bg-[linear-gradient(90deg,rgb(11_15_46/0.84)_0,rgb(11_15_46/0.62)_32%,rgb(11_15_46/0.12)_60%,transparent_80%)]" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#0e1230]" />
      <img
        src="/kv/web/folhagem.webp"
        alt=""
        decoding="async"
        width="240"
        height="307"
        className="absolute bottom-0 left-0 h-auto w-[15vw] md:w-[clamp(105px,9.5vw,190px)]"
      />
      <img
        src="/kv/web/folhagem.webp"
        alt=""
        decoding="async"
        width="240"
        height="307"
        className="absolute right-0 bottom-0 h-auto w-[15vw] -scale-x-100 md:w-[clamp(105px,9.5vw,190px)]"
      />
    </div>
  );
}
