/**
 * Celular deitado: paisagem, abaixo do corte de computador e com pouca altura.
 * É a mesma consulta da variante `deitado:` do Tailwind (`app/globals.css`);
 * mude as duas juntas (há teste).
 */
export const SIDEWAYS_QUERY =
  "screen and (orientation: landscape) and (width < 64rem) and (height < 40rem)";
