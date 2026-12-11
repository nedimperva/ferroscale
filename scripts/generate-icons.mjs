import sharp from "sharp";
import { readdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, "..");
const publicDir = join(rootDir, "public");
const splashDir = join(publicDir, "splash");
// The mark is one transparent SVG. Browsers and favicons get it bare; the
// installed-app icons (maskable, Apple touch, splash) get it on paper,
// because iOS and Android paint their own colour behind a transparent icon.
const markSource = readFileSync(join(publicDir, "brand", "ferroscale-mark.svg"));
const paper = "#faf8f4";

/** The mark at `size`, inset by `padding` (fraction of each side), on `background` or transparent. */
async function renderMark(size, padding = 0.06, background = null) {
  const inner = Math.round(size * (1 - padding * 2));
  const mark = await sharp(markSource, { density: Math.max(72, (inner / 100) * 72) })
    .resize(inner, inner)
    .png()
    .toBuffer();
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: background ?? { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: mark, gravity: "center" }])
    .png();
}

const icons = [
  { name: "icon-192.png", size: 192 },
  { name: "icon-512.png", size: 512 },
  // Maskable: the safe zone is the centre 80% circle, so pad generously.
  { name: "icon-maskable-512.png", size: 512, padding: 0.2, background: paper },
  { name: "apple-touch-icon.png", size: 180, padding: 0.14, background: paper },
  { name: "splash/apple-icon-180.png", size: 180, padding: 0.14, background: paper },
  { name: "splash/manifest-icon-192.maskable.png", size: 192, padding: 0.2, background: paper },
  { name: "splash/manifest-icon-512.maskable.png", size: 512, padding: 0.2, background: paper },
  { name: "favicon-32.png", size: 32, padding: 0 },
  { name: "favicon-48.png", size: 48, padding: 0.02 },
];

for (const { name, size, padding, background } of icons) {
  await (await renderMark(size, padding, background)).toFile(join(publicDir, name));
  console.log(`Generated ${name} (${size}x${size})`);
}

const faviconImages = await Promise.all(
  [16, 32, 48].map(async (size) => ({
    size,
    buffer: await (await renderMark(size, 0)).toBuffer(),
  })),
);

writeFileSync(join(rootDir, "src", "app", "favicon.ico"), createIco(faviconImages));

const splashFiles = readdirSync(splashDir).filter((file) =>
  /^apple-splash-\d+-\d+\.jpg$/.test(file),
);

// Launch screens: the mark alone, small and centred on paper.
for (const file of splashFiles) {
  const match = file.match(/^apple-splash-(\d+)-(\d+)\.jpg$/);
  if (!match) {
    continue;
  }

  const width = Number(match[1]);
  const height = Number(match[2]);
  const markSize = Math.round(Math.min(width, height) * 0.22);
  const mark = await (await renderMark(markSize, 0)).toBuffer();
  await sharp({ create: { width, height, channels: 3, background: paper } })
    .composite([{ input: mark, gravity: "center" }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(join(splashDir, file));
  console.log(`Generated ${file}`);
}

console.log("\nAll brand icons and startup images generated.");

function createIco(images) {
  const headerSize = 6;
  const directorySize = images.length * 16;
  let offset = headerSize + directorySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  const entries = [];
  const buffers = [];

  for (const image of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 0);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(image.buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    buffers.push(image.buffer);
    offset += image.buffer.length;
  }

  return Buffer.concat([header, ...entries, ...buffers]);
}
