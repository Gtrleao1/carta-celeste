// Gera as versões leves das imagens do kit que vão para a home, no tamanho em
// que aparecem (2x para telas nítidas). Os originais ficam em public/kv.
// Uso: node scripts/build-kv-web.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = path.join(process.cwd(), "public", "kv");
const out = path.join(dir, "web");
fs.mkdirSync(out, { recursive: true });

const jobs = [
  // ilustrações dos cartões: 130 px de altura na tela
  ...[
    "identidade",
    "emocoes",
    "relacional",
    "comportamento",
    "trabalho",
    "tensoes",
  ].map((n) => ({
    from: `c-${n}.webp`,
    to: `c-${n}.webp`,
    resize: { height: 260 },
    q: 50,
  })),
  { from: "mar.webp", to: "mar-m.webp", resize: { width: 720 }, q: 50 },
  { from: "mar.webp", to: "mar.webp", resize: { width: 1400 }, q: 50 },
  { from: "folhagem.webp", to: "folhagem.webp", resize: { width: 240 }, q: 50 },
  { from: "caravela.webp", to: "caravela.webp", resize: { width: 340 }, q: 55 },
];
for (const j of jobs) {
  const info = await sharp(path.join(dir, j.from))
    .resize(j.resize)
    .webp({ quality: j.q })
    .toFile(path.join(out, j.to));
  console.log(
    j.to,
    info.width + "x" + info.height,
    Math.round(info.size / 1024) + "KB",
  );
}
