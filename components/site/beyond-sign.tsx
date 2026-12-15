/* eslint-disable @next/next/no-img-element -- arquivos já no tamanho em que aparecem (public/kv/web); sem hidratação extra */
import type { ReactNode } from "react";

import { AnchorLink } from "@/components/site/anchor-link";
import { buttonVariants } from "@/components/ui/button";
import { CTA_LABEL } from "@/lib/site-config";

type Topic = {
  title: string;
  question: string;
  text: string;
  image: { src: string; width: number; height: number };
};

/** Temas da leitura, na linguagem de quem pergunta. Ilustrações do KV (decorativas). */
const TOPICS: Topic[] = [
  {
    title: "Sua identidade",
    question: "Por que os outros te veem de um jeito e você se sente de outro?",
    text: "Sol, Lua e Ascendente, e como os três conversam dentro de você.",
    image: { src: "/kv/web/c-identidade.webp", width: 380, height: 260 },
  },
  {
    title: "Suas emoções",
    question: "O que você precisa para se sentir em paz?",
    text: "Como você sente, o que te acolhe e o que te desestabiliza.",
    image: { src: "/kv/web/c-emocoes.webp", width: 214, height: 260 },
  },
  {
    title: "Sua dinâmica relacional",
    question: "O que você procura no amor e onde costuma tropeçar?",
    text: "Seu jeito de se aproximar, de conquistar e de se proteger.",
    image: { src: "/kv/web/c-relacional.webp", width: 226, height: 260 },
  },
  {
    title: "Seu comportamento",
    question: "Como você reage, decide e recomeça?",
    text: "Seus impulsos, seu ritmo e a energia que te move.",
    image: { src: "/kv/web/c-comportamento.webp", width: 215, height: 260 },
  },
  {
    title: "Seu trabalho e seus talentos",
    question: "Onde o seu jeito rende mais?",
    text: "O que te motiva e que talentos aparecem na forma como você trabalha.",
    image: { src: "/kv/web/c-trabalho.webp", width: 174, height: 260 },
  },
  {
    title: "Suas tensões internas",
    question: "Por que parte de você puxa para um lado e parte para o outro?",
    text: "Os conflitos do seu mapa, com o lado difícil e o lado que vira força.",
    image: { src: "/kv/web/c-tensoes.webp", width: 281, height: 260 },
  },
];

/**
 * "Muito além do seu signo solar": o que a pessoa vai descobrir sobre si,
 * ligado às partes da leitura. Texto e ícones estáticos (sem cliente).
 */
export function BeyondSign({
  buyHref,
  children,
}: {
  buyHref: string;
  /** Entra entre o parágrafo de abertura e os cartões (a roda dos planetas). */
  children?: ReactNode;
}) {
  return (
    <section
      id="descobrir"
      aria-labelledby="titulo-descobrir"
      // Embaixo o respiro é menor: a mandala vem logo em seguida.
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pt-14 pb-6"
    >
      <p className="text-primary text-sm font-medium tracking-widest uppercase">
        Muito além do seu signo solar
      </p>
      <h2 id="titulo-descobrir" className="mt-2 text-4xl font-semibold">
        Você é mais do que o seu signo.
      </h2>
      <p className="text-muted-foreground mt-2 max-w-prose text-lg">
        O signo do Sol é uma só peça. Seu mapa astral junta dez planetas, doze
        casas e os ângulos entre eles. Em vez de uma frase genérica, você recebe
        uma leitura completa integrando personalidade e comportamento.
      </p>

      {children}

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((t, i) => (
          <li
            key={t.title}
            className="kv-frame bg-card grid content-start gap-3 p-6"
          >
            <img
              src={t.image.src}
              alt=""
              decoding="async"
              loading="lazy"
              width={t.image.width}
              height={t.image.height}
              className="h-[130px] w-auto drop-shadow-[0_10px_14px_rgb(0_0_0/0.5)]"
            />
            <p className="text-primary text-xs font-medium tracking-[0.22em] uppercase">
              {`Nº ${i + 1} · ${t.title}`}
            </p>
            <h3 className="font-heading text-2xl leading-snug font-semibold">
              {t.question}
            </h3>
            <p className="text-muted-foreground leading-relaxed">{t.text}</p>
          </li>
        ))}
      </ul>

      <p className="text-primary mx-auto mt-8 max-w-prose text-center text-balance lg:mt-12 lg:text-2xl lg:leading-snug">
        Tudo em linguagem simples, com exemplos do dia a dia. Sem precisar
        entender de astrologia.
      </p>
      <div className="mt-6 flex justify-center">
        <AnchorLink
          href={buyHref}
          className={buttonVariants({ size: "lg" }) + " h-12 px-6 text-base"}
        >
          {CTA_LABEL}
        </AnchorLink>
      </div>
    </section>
  );
}
