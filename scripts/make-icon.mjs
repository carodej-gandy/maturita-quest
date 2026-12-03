// Vykreslí ikonu aplikace (blesk na fialovém čtverci) bez dalších knihoven: assets/icon.ico + icon.png.
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const BOLT = [[0.57, 0.1], [0.23, 0.57], [0.46, 0.57], [0.39, 0.9], [0.78, 0.41], [0.54, 0.41], [0.67, 0.1]];
const RADIUS = 0.23;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function inRounded(x, y) {
  const dx = Math.max(RADIUS - x, 0, x - (1 - RADIUS));
  const dy = Math.max(RADIUS - y, 0, y - (1 - RADIUS));
  return dx * dx + dy * dy <= RADIUS * RADIUS;
}

function inPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function colorAt(x, y) {
  if (!inRounded(x, y)) return null;
  if (inPolygon(x, y, BOLT)) return mix([255, 236, 140], [255, 140, 50], y);
  if (inPolygon(x - 0.035, y - 0.04, BOLT)) return [26, 14, 66];
  return mix([140, 108, 255], [42, 24, 120], (x + y) / 2);
}

function png(size) {
  const samples = 4;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const sum = [0, 0, 0];
      let hits = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const color = colorAt((px + (sx + 0.5) / samples) / size, (py + (sy + 0.5) / samples) / size);
          if (!color) continue;
          hits++;
          color.forEach((v, i) => (sum[i] += v));
        }
      }
      const offset = py * (size * 4 + 1) + 1 + px * 4;
      if (hits) sum.forEach((v, i) => (raw[offset + i] = Math.round(v / hits)));
      raw[offset + 3] = Math.round((hits / (samples * samples)) * 255);
    }
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

function ico(sizes) {
  const images = sizes.map(png);
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((size, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size % 256, at);
    header.writeUInt8(size % 256, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(images[i].length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += images[i].length;
  });
  return Buffer.concat([header, ...images]);
}

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
mkdirSync(assets, { recursive: true });
writeFileSync(`${assets}icon.ico`, ico([16, 24, 32, 48, 64, 128, 256]));
writeFileSync(`${assets}icon.png`, png(256));
console.log('Ikona vytvořena v assets/.');
