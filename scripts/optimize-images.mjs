// Genera variantes WebP responsivas junto a cada imagen de producto:
//   public/img/products/<cat>/<nombre>.jpg  ->  <nombre>-400.webp y <nombre>-800.webp
// El JPG original se conserva como `src` de respaldo; el pipe `imageSrcset` arma el srcset.
// Uso: npm run images   (idempotente: solo regenera lo que cambió)
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const ROOT = new URL('../public/img/products/', import.meta.url);
const WIDTHS = [400, 800];
const SOURCE = /\.(jpe?g|png)$/i;

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (SOURCE.test(entry.name)) yield path;
  }
}

let generated = 0;
let skipped = 0;
let savedBytes = 0;

for (const file of walk(ROOT.pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const { dir, name } = parse(file);
  const sourceTime = statSync(file).mtimeMs;
  for (const width of WIDTHS) {
    const target = join(dir, `${name}-${width}.webp`);
    if (existsSync(target) && statSync(target).mtimeMs >= sourceTime) {
      skipped++;
      continue;
    }
    const info = await sharp(file)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(target);
    savedBytes += statSync(file).size - info.size;
    generated++;
  }
}

console.log(`WebP generados: ${generated}, sin cambios: ${skipped}, diferencia vs. JPG original: ${Math.round(savedBytes / 1024)} KB`);
