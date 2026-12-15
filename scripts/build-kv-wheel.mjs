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
await sharp(path.join(dir, "ceu.webp"))
  .resize(360)
  .webp({ quality: 70 })
  .toFile(path.join(out, "ceu.webp"));

for (const f of fs.readdirSync(out)) {
  console.log(f, fs.statSync(path.join(out, f)).size);
}
