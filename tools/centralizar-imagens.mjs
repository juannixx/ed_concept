// @ts-nocheck
// Apara o espaço em branco em volta do produto e recentraliza num quadrado,
// para todas as peças ficarem alinhadas dentro do card. sharp já é dependência.
// Script Node de uso manual (dev), fora do build do site.
import sharp from 'sharp';
import { readdirSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const CANVAS = 1000;   // lado do quadrado final
const CONTENT = 850;   // maior lado do produto dentro do quadrado
const BG = { r: 255, g: 255, b: 255 };
const RAIZ = path.resolve(import.meta.dirname, '..');
const DIR = path.join(RAIZ, 'src/assets/products');

const modo = process.argv[2] || 'sample';
const saidaSample = path.join(RAIZ, '.superpowers/sdd/img-sample');

async function processar(inPath, outPath, ext) {
  const conteudo = await sharp(inPath)
    .flatten({ background: BG })                 // remove transparência sobre branco
    .trim({ threshold: 12 })                     // apara borda uniforme (branco)
    .resize(CONTENT, CONTENT, { fit: 'inside', withoutEnlargement: false })
    .toBuffer();
  let img = sharp({ create: { width: CANVAS, height: CANVAS, channels: 3, background: BG } })
    .composite([{ input: conteudo, gravity: 'center' }]);
  img = /\.png$/i.test(ext) ? img.png() : img.jpeg({ quality: 88 });
  await img.toFile(outPath);
}

if (modo === 'sample') {
  mkdirSync(saidaSample, { recursive: true });
  const alvos = [
    ['bandeja-marmorizada', '1.png'],
    ['espelho-organico', '1.png'],
    ['bandeja-croco', '1.png'],
    ['bandeja-laqueada', '1.png'],
  ];
  for (const [slug, arq] of alvos) {
    const inP = path.join(DIR, slug, arq);
    if (existsSync(inP)) { await processar(inP, path.join(saidaSample, `${slug}__${arq}`), arq); console.log('sample:', slug, arq); }
  }
} else {
  let n = 0;
  for (const slug of readdirSync(DIR)) {
    const sub = path.join(DIR, slug);
    for (const arq of readdirSync(sub).filter((f) => /\.(png|jpe?g)$/i.test(f))) {
      const p = path.join(sub, arq);
      await processar(p, p, arq); n++;
    }
  }
  console.log(`centralizadas ${n} imagens`);
}
