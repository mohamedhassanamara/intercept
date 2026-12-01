// Generates every icon and splash image from one SVG glyph.
// Run: node scripts/generate-assets.mjs
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const BG = '#0B1220';
const TEAL = '#5EEAD4';
const WHITE = '#FFFFFF';

// A ring with a wave through it, drawn in a 1024 x 1024 space.
function glyph(color) {
  return `
    <circle cx="512" cy="512" r="300" fill="none" stroke="${color}" stroke-width="64"/>
    <path d="M232 560 C 332 440, 432 440, 512 540 S 692 640, 792 520"
          fill="none" stroke="${color}" stroke-width="64" stroke-linecap="round"/>`;
}

function svg({ background, color, scale }) {
  const offset = (1 - scale) * 512;
  const bg = background ? `<rect width="1024" height="1024" fill="${background}"/>` : '';
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
      ${bg}
      <g transform="translate(${offset} ${offset}) scale(${scale})">${glyph(color)}</g>
    </svg>`,
  );
}

const outputs = [
  // [file, svg, size]
  ['assets/icon.png', svg({ background: BG, color: TEAL, scale: 0.8 }), 1024], // iOS + fallback: no transparency
  ['assets/adaptive-foreground.png', svg({ color: TEAL, scale: 0.6 }), 1024], // inside the Android safe zone
  ['assets/adaptive-monochrome.png', svg({ color: WHITE, scale: 0.6 }), 1024], // Android themed icons
  ['assets/splash-icon.png', svg({ color: TEAL, scale: 0.9 }), 512],
  ['assets/notification-icon.png', svg({ color: WHITE, scale: 0.9 }), 96], // white on transparent
];

await mkdir('assets', { recursive: true });
for (const [file, input, size] of outputs) {
  await sharp(input).resize(size, size).png().toFile(file);
  console.log(`wrote ${file} (${size}x${size})`);
}
