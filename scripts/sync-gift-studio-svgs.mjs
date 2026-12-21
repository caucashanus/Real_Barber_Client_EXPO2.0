import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Zdroj: docs/gift-studio-svg-for-native (handoff z webu). */
const sourceDir = path.join(root, 'docs/gift-studio-svg-for-native');
const assetsDir = path.join(root, 'assets/img/gift-studio');

const pairs = [
  ['digitalni-klasicky.svg', 'digital-classic.svg', 'DIGITAL_CLASSIC'],
  ['digitalni-vanocni.svg', 'digital-christmas.svg', 'DIGITAL_CHRISTMAS'],
  ['digitalni-narozeninovy.svg', 'digital-birthday.svg', 'DIGITAL_BIRTHDAY'],
  ['fyzicka-kovova-karta.svg', 'physical-card.svg', 'PHYSICAL_CARD'],
];

let out = `/** Generated from docs/gift-studio-svg-for-native — run: npm run sync:gift-studio-svgs */\n\n`;

for (const [sourceName, assetName, constName] of pairs) {
  const sourcePath = path.join(sourceDir, sourceName);
  const assetPath = path.join(assetsDir, assetName);
  const xml = fs.readFileSync(sourcePath, 'utf8');
  fs.copyFileSync(sourcePath, assetPath);
  out += `export const GIFT_STUDIO_SVG_${constName} = ${JSON.stringify(xml)};\n\n`;
}

const target = path.join(root, 'constants/giftStudioSvgXml.ts');
fs.writeFileSync(target, out);
console.log(`Synced ${pairs.length} SVGs → assets + ${target}`);