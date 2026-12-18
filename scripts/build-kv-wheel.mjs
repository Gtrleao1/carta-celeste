// Gera as imagens leves da roda da home a partir dos originais do kit em
// public/kv: medalhões dos signos (96 px) e o céu do centro (360 px de largura).
// Uso: node scripts/build-kv-wheel.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = path.join(process.cwd(), "public", "kv");
const out = path.join(dir, "roda");
fs.mkdirSync(out, { recursive: true });

const signs = [
  "aries",
  "touro",
  "gemeos",
  "cancer",
  "leao",
  "virgem",
  "libra",
  "escorpiao",
  "sagitario",
  "capricornio",
  "aquario",
  "peixes",
];
for (const s of signs) {
  await sharp(path.join(dir, `s-${s}.webp`))
    .resize(96, 96)
    .webp({ quality: 80 })
    .toFile(path.join(out, `${s}.webp`));
}
// Planetas pintados (discos da roda do céu, 28 px exibidos; 2x para telas nítidas).
for (const p of [
  "sol",
  "lua",
  "mercurio",
  "venus",
  "marte",
  "jupiter",
  "saturno",
  "urano",
  "netuno",
  "plutao",
]) {
  await sharp(path.join(dir, `p-${p}.webp`))
    .resize(64, 64, { fit: "inside" })
    .webp({ quality: 80 })
    .toFile(path.join(out, `p-${p}.webp`));
  // Versão maior, para a órbita dos planetas (até ~100 px exibidos).
  await sharp(path.join(dir, `p-${p}.webp`))
    .resize(200, 200, { fit: "inside" })
    .webp({ quality: 80 })
    .toFile(path.join(out, `pg-${p}.webp`));
}
await sharp(path.join(dir, "ceu.webp"))
  .resize(360)
  .webp({ quality: 70 })
  .toFile(path.join(out, "ceu.webp"));

for (const f of fs.readdirSync(out)) {
  console.log(f, fs.statSync(path.join(out, f)).size);
}
