import Image from "next/image";

/**
 * Cenário pintado atrás da abertura da home (novo visual): céu da noite, mar
 * em duas faixas, caravela balançando e folhagem nas laterais. É só enfeite
 * (`aria-hidden`), sem cálculo nem JavaScript: o balanço é CSS em poucos
 * elementos e para com "reduzir movimento". O texto fica sobre um véu escuro
 * para manter o contraste AA.
 */
export function HeroScene() {
  return (
    <div
      aria-hidden="true"
      className="kv-scene pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#0b0f2e]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_68%_38%,#1b2368_0,#121846_45%,#0b0f2e_100%)]" />
      <div className="absolute inset-x-0 bottom-[30%] h-[24%] bg-[radial-gradient(ellipse_60%_100%_at_64%_100%,rgb(233_194_122/0.3),transparent_70%)]" />
      <div className="kv-sea-a absolute inset-x-0 bottom-0 h-[26%] bg-[url(/kv/mar.webp)] [mask-image:linear-gradient(to_bottom,transparent_0,#000_34%)] bg-cover bg-center md:h-[40%]" />
      <Image
        src="/kv/caravela.webp"
        alt=""
        width={1000}
        height={769}
        sizes="190px"
        className="kv-ship absolute bottom-[6%] left-[4%] h-auto w-[104px] md:bottom-[10%] md:left-[40.5%] md:w-[clamp(120px,12vw,190px)]"
      />
      <div className="kv-sea-b absolute inset-x-0 bottom-0 h-[14%] bg-[url(/kv/mar.webp)] [mask-image:linear-gradient(to_bottom,transparent_0,#000_70%)] bg-cover bg-center opacity-90 md:h-[22%]" />
      {/* Véu: o texto fica sobre a parte mais escura. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_15_46/0.74)_0,rgb(11_15_46/0.5)_50%,rgb(11_15_46/0.1)_100%)] md:bg-[linear-gradient(90deg,rgb(11_15_46/0.84)_0,rgb(11_15_46/0.62)_32%,rgb(11_15_46/0.12)_60%,transparent_80%)]" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#0e1230]" />
      <Image
        src="/kv/folhagem.webp"
        alt=""
        width={595}
        height={760}
        sizes="190px"
        className="absolute bottom-0 left-0 h-auto w-[15vw] [mask-image:linear-gradient(to_top,transparent_0,#000_10%)] md:w-[clamp(105px,9.5vw,190px)]"
      />
      <Image
        src="/kv/folhagem.webp"
        alt=""
        width={595}
        height={760}
        sizes="190px"
        className="absolute right-0 bottom-0 h-auto w-[15vw] -scale-x-100 [mask-image:linear-gradient(to_top,transparent_0,#000_10%)] md:w-[clamp(105px,9.5vw,190px)]"
      />
    </div>
  );
}
