/**
 * Trava contra aspectos inventados. A IA recebe a lista completa de aspectos do
 * mapa, mas já escreveu "quadratura entre Marte e Mercúrio" num mapa sem esse
 * aspecto (a instrução da seção dizia "se houver") e abriu um bloco para dizer
 * que um aspecto não existia. Aqui o código, e não a IA, decide:
 *
 *  1. antes: trechos condicionais das instruções (`[[se Marte quadratura
 *     Mercúrio]] … [[fim]]`) só vão para a IA se o mapa tiver o aspecto;
 *  2. depois: o texto pronto é conferido contra o mapa calculado; o que citar
 *     um aspecto inexistente é reescrito e, na última tentativa, retirado.
 *
 * Tudo puro: recebe o texto e o `ChartData`.
 */
import type { ChartData } from "@/lib/astro";
import { ASPECTS, PLANETS } from "@/lib/astro";

type AspectId = (typeof ASPECTS)[number]["id"];

const POINTS = ["Nodo Norte", "Ascendente", "Meio do Céu"];
const NAMES = [...PLANETS.map((p) => p.name), ...POINTS];
const ID_BY_NAME = new Map<string, string>(PLANETS.map((p) => [p.name, p.id]));

const ASPECT_BY_WORD: [RegExp, AspectId][] = [
  [/^conjun/i, "conjunction"],
  [/^sext/i, "sextile"],
  [/^quadratura/i, "square"],
  [/^tr[íi]gono/i, "trine"],
  [/^(oposi|opost)/i, "opposition"],
];
const aspectOf = (word: string) =>
  ASPECT_BY_WORD.find(([re]) => re.test(word))![1];

/** O aspecto existe no mapa? Sem `type`, vale qualquer aspecto entre os dois. */
export function hasAspect(
  chart: ChartData,
  a: string,
  b: string,
  type?: AspectId,
): boolean {
  const x = ID_BY_NAME.get(a);
  const y = ID_BY_NAME.get(b);
  return chart.aspects.some(
    (s) =>
      (type === undefined || s.type === type) &&
      ((s.planet_a === x && s.planet_b === y) ||
        (s.planet_a === y && s.planet_b === x)),
  );
}

// ---------------------------------------------------------------------------
// 1) Instruções condicionais
// ---------------------------------------------------------------------------

const PLANET_ALT = PLANETS.map((p) => p.name).join("|");
const TYPE_ALT = "(?:conjunção|sextil|quadratura|trígono|oposição)";
const MARKER = new RegExp(
  `\\[\\[se (${PLANET_ALT}) (aspecto|${TYPE_ALT}(?:\\|${TYPE_ALT})*) (${PLANET_ALT})\\]\\]([\\s\\S]*?)\\[\\[fim\\]\\]`,
  "g",
);

/** Há `[[` ou `]]` que não forma um trecho condicional válido? */
export function hasBrokenMarker(instructions: string): boolean {
  const rest = instructions.replace(MARKER, "$4");
  return rest.includes("[[") || rest.includes("]]");
}

/**
 * Mantém só os trechos condicionais que valem para este mapa. Marcação quebrada
 * nunca chega à IA: o trecho é descartado.
 */
export function resolveInstructions(
  instructions: string,
  chart: ChartData,
): string {
  return instructions
    .replace(MARKER, (_, a: string, kinds: string, b: string, body: string) => {
      const found =
        kinds === "aspecto"
          ? hasAspect(chart, a, b)
          : kinds.split("|").some((k) => hasAspect(chart, a, b, aspectOf(k)));
      return found ? body : "";
    })
    .replace(/\[\[se [\s\S]*?(\[\[fim\]\]|$)/g, "")
    .replace(/\[\[fim\]\]/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

// ---------------------------------------------------------------------------
// 2) Conferência do texto pronto
// ---------------------------------------------------------------------------

export type AspectProblem = {
  /** O que está errado, em palavras ("quadratura entre Marte e Mercúrio"). */
  claim: string;
};

const L = "(?<![\\p{L}])";
const R = "(?![\\p{L}])";
const P = `${L}(${NAMES.join("|")})${R}`;
/** Nomes dos aspectos no singular e no plural. */
const WORDS =
  "conjunções|conjunção|sextis|sextil|quadraturas|quadratura|trígonos|trígono|oposições|oposição";
const A = `${L}(${WORDS})${R}`;
const ART =
  "(?:(?:o|a|ao|à|do|da|os|as)\\s+)?(?:(?:seu|sua)\\s+)?(?:planeta\\s+)?";
const ADV = "(?:(?:também|ainda|já|aqui)\\s+)?";
const VERB =
  "(?:(?:está|estão|forma|formam|formar|formando|faz|fazem|fazer|fica|ficam|tem|têm)\\s+)?";
const ONE = "(?:(?:um|uma)\\s+)?";

type Pair = { type: AspectId; a: string; b: string; at: number };

type Pattern = {
  regex: RegExp;
  /** [palavra do aspecto, planeta, planeta] */
  read: (m: RegExpMatchArray) => [string, string, string];
  /** Grupo com o texto solto entre o aspecto e a dupla, se houver. */
  gap?: number;
};

const pattern = (
  source: string,
  read: Pattern["read"],
  gap?: number,
): Pattern => ({ regex: new RegExp(source, "giu"), read, gap });

/** Formas em que o texto liga dois planetas por um aspecto. */
const PATTERNS: Pattern[] = [
  // "a quadratura entre Marte e Mercúrio", "o sextil de Marte com Saturno"
  pattern(
    `${A}([^.;:!?()]{0,45}?)${L}(?:entre|de|do|da)\\s+${ART}${P}\\s+(?:e|com)\\s+${ART}${P}`,
    (m) => [m[1], m[3], m[4]],
    2,
  ),
  // "Sol em quadratura com Plutão", "a Lua forma um trígono com Plutão"
  pattern(
    `${P}\\s+${ADV}${VERB}${ADV}${ONE}(?:em\\s+)?${A}\\s+(?:com|a|ao|à)\\s+${ART}${P}`,
    (m) => [m[2], m[1], m[3]],
  ),
  // "na oposição Sol e Saturno"
  pattern(`${A}\\s+${P}\\s+e\\s+${ART}${P}`, (m) => [m[1], m[2], m[3]]),
  // "Lua trígono Plutão"
  pattern(`${P}\\s+${A}\\s+${P}`, (m) => [m[2], m[1], m[3]]),
  // "Lua oposta a Netuno"
  pattern(
    `${P}\\s+(?:está\\s+|fica\\s+)?(?:em\\s+)?${L}(opost[oa])\\s+(?:a|ao|à)\\s+${ART}${P}`,
    (m) => [m[2], m[1], m[3]],
  ),
  // "Marte e Saturno formam um sextil"
  pattern(
    `${P}\\s+e\\s+${ART}${P}\\s+(?:formam|fazem|estão\\s+em|em)\\s+${ONE}${A}`,
    (m) => [m[3], m[1], m[2]],
  ),
];

/** "o trígono com a Lua": um lado só (o outro é o planeta da seção). */
const SINGLE = new RegExp(`${A}\\s+com\\s+${ART}${P}`, "giu");

const ANY = `(?:aspectos|aspecto|${WORDS})`;

/** Frases que comentam a falta de um aspecto (proibidas no texto). */
const ABSENCE = [
  // "não forma aspecto", "não há quadratura", "o seu mapa não traz um sextil"
  new RegExp(
    `${L}(?:não\\s+(?:forma|formam|faz|fazem|há|existe|existem|tem|têm|traz|trazem|mostra|mostram|apresenta|apresentam|registra)|sem\\s+(?:formar|fazer)|nenhum|nenhuma)\\s+(?:(?:um|uma|nenhum|nenhuma)\\s+)?${ANY}${R}`,
    "iu",
  ),
  // "está em sextil com nenhum planeta"
  new RegExp(`${L}${ANY}\\s+com\\s+nenhum`, "iu"),
];

/** O texto não pode falar dos "dados" que a IA recebeu. */
const META =
  /(?<![\p{L}])(?:(?:nos|dos|os)\s+(?:seus\s+)?dados\s+(?:fornecidos|deste mapa|do seu mapa)|(?:nos|dos)\s+seus\s+dados|dados\s+fornecidos|os\s+dados\s+(?:não\s+)?trazem)(?![\p{L}])/iu;

const planetNames = (s: string) =>
  [...s.matchAll(new RegExp(P, "gu"))].map((m) => m[1]);

/** Nomes de planeta com a grafia da lista (o padrão ignora maiúsculas). */
const proper = (name: string) =>
  NAMES.find((n) => n.toLowerCase() === name.toLowerCase()) ?? name;

const LABEL = new Map(ASPECTS.map((a) => [a.id, a.name.toLowerCase()]));

/** Problemas de uma frase. */
function sentenceProblems(sentence: string, chart: ChartData): string[] {
  const found: string[] = [];
  if (ABSENCE.some((re) => re.test(sentence))) {
    found.push(`comentário sobre aspecto que não existe: "${sentence.trim()}"`);
  } else if (META.test(sentence)) {
    found.push(`comentário sobre os dados recebidos: "${sentence.trim()}"`);
  }

  const covered: number[] = [];
  const pairs: Pair[] = [];
  for (const { regex, read, gap } of PATTERNS) {
    for (const m of sentence.matchAll(regex)) {
      // O miolo entre o aspecto e a dupla não pode citar outro planeta.
      if (gap !== undefined && planetNames(m[gap]).length > 0) continue;
      const [word, a, b] = read(m);
      const wordAt = m.index + m[0].toLowerCase().indexOf(word.toLowerCase());
      covered.push(wordAt);
      pairs.push({
        type: aspectOf(word),
        a: proper(a),
        b: proper(b),
        at: wordAt,
      });
    }
  }
  for (const p of pairs) {
    // O mesmo aspecto pode casar em mais de um padrão: basta um estar certo.
    const sameWord = pairs.filter((q) => q.at === p.at);
    if (sameWord.some((q) => hasAspect(chart, q.a, q.b, q.type))) continue;
    found.push(`${LABEL.get(p.type)} entre ${p.a} e ${p.b}`);
  }

  for (const m of sentence.matchAll(SINGLE)) {
    if (covered.includes(m.index)) continue;
    const type = aspectOf(m[1]);
    const name = proper(m[2]);
    const id = ID_BY_NAME.get(name);
    const exists = chart.aspects.some(
      (s) => s.type === type && (s.planet_a === id || s.planet_b === id),
    );
    if (!exists) found.push(`${LABEL.get(type)} com ${name}`);
  }
  return [...new Set(found)];
}

/** Duplas que um título pode juntar sem haver aspecto (temas das seções). */
const FREE_PAIRS = [
  ["Sol", "Lua"],
  ["Júpiter", "Saturno"],
  ["Urano", "Netuno"],
  ["Urano", "Plutão"],
  ["Netuno", "Plutão"],
];

/** Título "Mercúrio e Marte: …" de uma dupla sem nenhuma ligação no mapa. */
function headingProblems(heading: string, chart: ChartData): string[] {
  const found = sentenceProblems(heading, chart);
  const pair = new RegExp(
    `^\\s*(?:(?:o|a)\\s+)?${P}\\s+e\\s+${ART}${P}\\s*(?::|$)`,
    "u",
  ).exec(heading);
  if (!pair) return found;
  const [, a, b] = pair;
  const free = FREE_PAIRS.some((f) => f.includes(a) && f.includes(b));
  const x = chart.planets.find((p) => p.name === a);
  const y = chart.planets.find((p) => p.name === b);
  const together =
    x && y && (x.sign === y.sign || (x.house !== null && x.house === y.house));
  if (!free && !together && !hasAspect(chart, a, b)) {
    found.push(`bloco sobre ${a} e ${b}, que não formam aspecto`);
  }
  return found;
}

type Unit = {
  kind: "heading" | "text";
  /** Posição da primeira linha no texto. */
  start: number;
  lines: string[];
};

const LIST_ITEM = /^\s*(?:[-*•]|\d{1,3}[.)])\s/;

/** Divide o Markdown em títulos, parágrafos e itens de lista. */
function units(markdown: string): Unit[] {
  const out: Unit[] = [];
  let open: Unit | null = null;
  markdown.split("\n").forEach((line, start) => {
    if (!line.trim()) {
      open = null;
    } else if (/^\s*#{1,6}\s/.test(line)) {
      out.push({ kind: "heading", start, lines: [line] });
      open = null;
    } else if (LIST_ITEM.test(line) || !open) {
      open = { kind: "text", start, lines: [line] };
      out.push(open);
    } else {
      open.lines.push(line);
    }
  });
  return out;
}

const plain = (s: string) => s.replace(/\*\*|__|\*/g, "");

function unitProblems(unit: Unit, chart: ChartData): string[] {
  const text = plain(unit.lines.join(" "));
  if (unit.kind === "heading") {
    return headingProblems(text.replace(/^\s*#+\s*/, ""), chart);
  }
  return text.split(/(?<=[.!?])\s+/).flatMap((s) => sentenceProblems(s, chart));
}

/** Tudo no texto que cita (ou comenta) um aspecto que o mapa não tem. */
export function findAspectProblems(
  markdown: string,
  chart: ChartData,
): AspectProblem[] {
  const claims = units(markdown).flatMap((u) => unitProblems(u, chart));
  return [...new Set(claims)].map((claim) => ({ claim }));
}

const isItem = (u: Unit) => LIST_ITEM.test(u.lines[0]);

/**
 * Retira o que está errado: o parágrafo (ou item) com a afirmação e, quando o
 * erro é o título, o bloco inteiro. O parágrafo de fechamento da seção (o último
 * do texto) fica, se ele próprio estiver certo.
 */
export function removeAspectProblems(source: string, chart: ChartData): string {
  const markdown = source.replace(/\r\n?/g, "\n");
  const all = units(markdown);
  const bad = all.map((u) => unitProblems(u, chart).length > 0);
  const keep = all.map((_, i) => !bad[i]);

  all.forEach((u, i) => {
    if (u.kind !== "heading" || !bad[i]) return;
    for (let j = i + 1; j < all.length && all[j].kind !== "heading"; j++) {
      const closing = j === all.length - 1 && !isItem(all[j]);
      if (!closing) keep[j] = false;
    }
  });
  // Título que ficou sem texto nenhum também sai.
  all.forEach((u, i) => {
    if (u.kind !== "heading" || !keep[i]) return;
    let hasBody = false;
    let had = false;
    for (let j = i + 1; j < all.length && all[j].kind !== "heading"; j++) {
      had = true;
      if (keep[j]) hasBody = true;
    }
    if (had && !hasBody) keep[i] = false;
  });

  // Só as linhas retiradas somem; o resto do texto fica exatamente como estava.
  const dropped = new Set(
    all.flatMap((u, i) => (keep[i] ? [] : u.lines.map((_, n) => u.start + n))),
  );
  return markdown
    .split("\n")
    .filter((_, n) => !dropped.has(n))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
