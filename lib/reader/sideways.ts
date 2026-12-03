/**
 * Celular deitado: paisagem, abaixo do corte de computador e com pouca altura.
 * É a mesma consulta da variante `deitado:` do Tailwind (`app/globals.css`);
 * mude as duas juntas (há teste).
 */
export const SIDEWAYS_QUERY =
  "screen and (orientation: landscape) and (width < 64rem) and (height < 40rem)";

/** Celular em pé (tela de toque estreita): onde vale ensinar a girar. */
export const UPRIGHT_PHONE_QUERY =
  "screen and (orientation: portrait) and (width < 40rem) and (pointer: coarse)";
