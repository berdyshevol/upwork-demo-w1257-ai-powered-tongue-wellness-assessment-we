import { deflateSync } from 'node:zlib';
import type { Page } from '@playwright/test';

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

/** A 96x96 pink "tongue" with a pale centre coating, as a real PNG. */
export function tonguePng(): Buffer {
  const w = 96, h = 96;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const dx = x - w / 2, dy = y - h / 2;
      const coat = dx * dx + dy * dy < 15 * 15;
      const o = y * (w * 3 + 1) + 1 + x * 3;
      raw[o] = coat ? 235 : 214;
      raw[o + 1] = coat ? 225 : 110;
      raw[o + 2] = coat ? 220 : 120;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export const photo = () => ({ name: 'tongue.png', mimeType: 'image/png', buffer: tonguePng() });

/** BYOK sentinel: lib/llm.ts answers deterministically for provider "mock". */
export async function seedMockKey(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('byok', JSON.stringify({ provider: 'mock', apiKey: 'test', model: 'mock' }));
  });
}

/** Landing → acknowledge → assess → upload → preview → analyze → /report. */
export async function runAssessment(page: Page) {
  await page.goto('/');
  await page.getByRole('checkbox', { name: /not a medical diagnosis/i }).click();
  await page.getByRole('button', { name: 'I understand, start' }).click();
  await page.waitForURL('**/assess');
  await page.getByTestId('upload-input').setInputFiles(photo());
  await page.getByRole('img', { name: 'Your tongue photo preview' }).waitFor();
  await page.getByRole('button', { name: 'Analyze' }).click();
  await page.waitForURL('**/report', { timeout: 15_000 });
}
