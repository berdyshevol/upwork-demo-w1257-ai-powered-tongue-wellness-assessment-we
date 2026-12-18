'use client';

export const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export function checkFile(f: File): string | null {
  if (!TYPES.includes(f.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name))
    return 'Please choose a JPEG, PNG or HEIC photo of your tongue.';
  if (f.size > MAX_BYTES) return 'That photo is over 5 MB. Try the camera button, or export a smaller copy.';
  return null;
}

async function decode(f: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(f);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    throw new Error('This browser could not read that photo (HEIC needs Safari or the camera button). Please use a JPEG or PNG.');
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

/**
 * Everything happens in the browser: downscale to a small JPEG for a vision model, and
 * measure colour statistics for the text-only shared fallback. Nothing is uploaded here.
 */
export async function prepare(f: File): Promise<{ jpegBase64: string; features: string }> {
  const img = await decode(f);
  const scale = Math.min(1, 768 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const jpegBase64 = canvas.toDataURL('image/jpeg', 0.82).split(',')[1];

  // central 60% region, where an extended tongue usually sits
  const x0 = Math.floor(w * 0.2), y0 = Math.floor(h * 0.2);
  const cw = Math.max(1, Math.floor(w * 0.6)), ch = Math.max(1, Math.floor(h * 0.6));
  const d = ctx.getImageData(x0, y0, cw, ch).data;
  let r = 0, g = 0, b = 0, pale = 0, deepRed = 0, glare = 0, dark = 0;
  const n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) {
    const R = d[i], G = d[i + 1], B = d[i + 2];
    r += R; g += G; b += B;
    const max = Math.max(R, G, B), min = Math.min(R, G, B);
    const sat = max ? (max - min) / max : 0;
    if (max > 190 && sat < 0.18) pale++;
    if (R > 150 && R > G * 1.8 && R > B * 1.6) deepRed++;
    if (max > 245 && sat < 0.06) glare++;
    if (max < 50) dark++;
  }
  const pct = (v: number) => `${Math.round((v / n) * 100)}%`;
  const features = [
    `average RGB of central region: ${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)}`,
    `pale/whitish pixels (possible coating): ${pct(pale)}`,
    `strongly red pixels: ${pct(deepRed)}`,
    `specular highlights (wetness/glare): ${pct(glare)}`,
    `very dark pixels (shadow/mouth): ${pct(dark)}`,
    `image aspect: ${w}x${h}`,
  ].join('\n');
  return { jpegBase64, features };
}
