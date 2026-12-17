// Keep the upload intact. Square placements remove only the empty outer margins.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const original = await readFile('public/brand/logo-cleaned.png');
const { width, height } = await sharp(original).metadata();
if (width !== 1408 || height !== 768) throw new Error('Check the PaperPe logo crop against the new source');

const square = () => sharp(original).extract({ left: 414, top: 96, width: 580, height: 580 });
const copies = (data, paths) => Promise.all(paths.map(file => writeFile(file, data)));
// Retain old public URLs and filenames for mail, cached pages and exported templates.
await copies(original, [
  'logo/logo.png', 'logo/logo_cleaned.png', 'logo/logo-transparent.png',
  'public/logo-transparent.png', 'public/paperpe-logo-transparent.png',
  'public/paperpe-logo-dark.png', 'public/paperpe-logo-white-bg.png',
]);
const sizes = new Map([
  [16, ['public/favicon-16x16.png']],
  [32, ['public/favicon-32x32.png']],
  [180, ['public/apple-touch-icon.png']],
  [192, ['public/icon-192.png', 'public/brand/paperpe.png']],
  [256, ['public/brand/oauth-logo.png']],
  [512, ['public/brand/logo-mark.png', 'public/brand/logo-mark-dark.png', 'public/icon-512.png',
    'public/emblem.png', 'public/emblem-transparent.png', 'public/paperpe-emblem-512.png',
    'public/paperpe-emblem-transparent.png']],
  [600, ['public/brand/logo-full.png', 'public/brand/logo-full-dark.png', 'public/logo.png']],
]);
for (const [size, paths] of sizes) {
  await copies(await square().resize(size).png().toBuffer(), paths);
}
for (const [file, w, h] of [['og-card', 1200, 630], ['trustpilot-logo-400x300', 400, 300]]) {
  await sharp(original).resize(w, h, {fit:'cover'}).png().toFile('public/brand/' + file + '.png');
}

// Store PNG frames in one Windows icon directory.
const frames = [16, 32, 48].map(size => square().resize(size).png().toBuffer());
const images = await Promise.all(frames);
const header = Buffer.alloc(6 + images.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
let offset = header.length;
images.forEach((data, i) => {
  const at = 6 + i * 16;
  header[at] = header[at + 1] = data.readUInt32BE(16);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(data.length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += data.length;
});
await writeFile('public/favicon.ico', Buffer.concat([header, ...images]));

// Embed the artwork so old SVG URLs still work when opened outside the site.
const png = await square().resize(512).png({palette:true, colours:256}).toBuffer();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512" width="512" height="512">
  <title>PaperPe</title>
  <image width="512" height="512" xlink:href="data:image/png;base64,${png.toString('base64')}"/>
</svg>\n`;
await copies(svg, ['public/paperpe-logo.svg', 'public/paperpe-logo-dark.svg', 'public/paperpe-emblem.svg']);
