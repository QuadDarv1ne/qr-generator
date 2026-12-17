import { describe, test, expect } from 'bun:test';
import sharp from 'sharp';
import jsQR from 'jsqr';
import { generateQRSVG } from './qr-renderer';
import type { EyeBallShape, EyeFrameShape } from './qr-types';

const baseColors = {
  mode: 'solid' as const,
  foregroundColor: '#000000',
  backgroundColor: '#ffffff',
  gradientType: 'linear' as const,
  gradientStartColor: '#000000',
  gradientEndColor: '#4F46E5',
  gradientRotation: 0,
  useSeparateDotColor: false,
  dotColor: '#000000',
  transparentBackground: false,
  useSeparateEyeColor: false,
  eyeFrameColor: '#000000',
  eyeBallColor: '#000000',
};

const makeSvg = (eyeFrame: EyeFrameShape, eyeBall: EyeBallShape, size = 1024) =>
  generateQRSVG({
    data: 'https://example.com',
    size,
    colors: baseColors,
    dotShape: 'square',
    eyeFrame,
    eyeBall,
    errorCorrection: 'M',
    margin: size * 0.08,
  });

/** Rasterize SVG the same way the /api/qr route does and decode with jsQR. */
async function decodeSvg(svg: string, size: number): Promise<string | null> {
  const png = await sharp(Buffer.from(svg), { density: 144 })
    .resize(size, size)
    .png()
    .toBuffer();
  const { data, info } = await sharp(png).raw().ensureAlpha().toBuffer({ resolveWithObject: true });
  const code = jsQR(new Uint8ClampedArray(data), info.width, info.height);
  return code ? code.data : null;
}

describe('generateQRSVG finder frame geometry', () => {
  test('square frame stroke stays inside the 7x7 finder zone', async () => {
    // 25 modules for 'https://example.com' at EC=M, size 660, margin 80 => moduleSize 20.
    // Finder zone starts at x=80; the frame path must sit on the center line of the
    // border modules (x=90), otherwise the moduleSize-wide stroke bleeds half a module
    // into the quiet zone and the finder pattern becomes unreadable.
    const svg = await generateQRSVG({
      data: 'https://example.com',
      size: 660,
      colors: baseColors,
      dotShape: 'square',
      eyeFrame: 'square',
      eyeBall: 'square',
      errorCorrection: 'M',
      margin: 80,
    });
    expect(svg).toContain('x="90" y="90" width="120" height="120"');
    expect(svg).not.toContain('x="80" y="80" width="140" height="140"');
  });

  test('rounded frame uses the same inset path as square', async () => {
    const svg = await generateQRSVG({
      data: 'https://example.com',
      size: 660,
      colors: baseColors,
      dotShape: 'square',
      eyeFrame: 'rounded',
      eyeBall: 'square',
      errorCorrection: 'M',
      margin: 80,
    });
    expect(svg).toContain('x="90" y="90" width="120" height="120"');
  });
});

describe('generateQRSVG scanability (jsQR)', () => {
  const cases: [EyeFrameShape, EyeBallShape][] = [
    ['square', 'square'],
    ['square', 'rounded'],
    ['rounded', 'rounded'],
    ['rounded', 'circle'],
    ['extra-rounded', 'square'],
    ['extra-rounded', 'dot'],
  ];

  for (const [eyeFrame, eyeBall] of cases) {
    test(`decodes with eyeFrame=${eyeFrame} eyeBall=${eyeBall}`, async () => {
      const svg = await makeSvg(eyeFrame, eyeBall);
      expect(await decodeSvg(svg, 1024)).toBe('https://example.com');
    });
  }
});
