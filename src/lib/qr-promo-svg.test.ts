import { describe, test, expect } from 'bun:test';
import { generatePromoSvg } from './qr-promo-svg';
import { PROMO_BRANDS, DEFAULT_PROMO_SETTINGS } from './qr-types';
import type { PromoSettings } from './qr-types';

const basePromo: PromoSettings = {
  ...DEFAULT_PROMO_SETTINGS,
  enabled: true,
};

const svgOpts = {
  data: 'https://example.com',
  size: 600,
  dotShape: 'square' as const,
  eyeFrame: 'square' as const,
  eyeBall: 'square' as const,
  errorCorrection: 'H' as const,
  marginPct: 8,
  logo: null,
  logoSize: 22,
  logoShape: 'rounded' as const,
};

describe('generatePromoSvg', () => {
  test('returns a valid SVG string', async () => {
    const svg = await generatePromoSvg({ ...svgOpts, promo: { ...basePromo, brand: 'youtube' } });
    expect(svg).toBeTruthy();
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  });

  test('uses the poster size for width and height', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      size: 800,
      promo: { ...basePromo, brand: 'youtube' },
    });
    expect(svg).toContain('width="800"');
    expect(svg).toContain('height="800"');
    expect(svg).toContain('viewBox="0 0 800 800"');
  });

  test('multi-QR mode produces a portrait 4:5 poster', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      size: 1000,
      promo: {
        ...basePromo,
        brand: 'youtube',
        multiQr: true,
        multiQrEntries: [
          { id: 'e1', brand: 'youtube', data: 'https://youtube.com', label: '' },
        ],
      },
    });
    expect(svg).toContain('width="1000"');
    expect(svg).toContain('height="1250"');
    expect(svg).toContain('viewBox="0 0 1000 1250"');
  });

  test('uses black background by default', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube' },
    });
    expect(svg).toContain('fill="#000000"');
  });

  test('respects custom background color', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', backgroundColor: '#1A1A2E' },
    });
    expect(svg).toContain('fill="#1A1A2E"');
  });

  test('falls back to black for a malformed background color', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', backgroundColor: '"><script>' },
    });
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('fill="#000000"');
  });

  test('falls back to the brand color for a malformed custom color', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', customColor: 'red' },
    });
    expect(svg).not.toContain('red');
    expect(svg).toMatch(/stroke="#FF0000"/);
  });

  test('includes the brand label text', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', showLabel: true },
    });
    expect(svg).toContain('YouTube');
  });

  test('hides the label when showLabel is false', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', showLabel: false },
    });
    // The word "YouTube" should NOT appear as a <text> element
    expect(svg).not.toContain('>YouTube<');
  });

  test('subtitle is rendered above the label', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'tbank' },
    });
    expect(svg).toContain('Перевод по СБП');
    expect(svg).toContain('ТБанк');
  });

  test('arrow is rendered when showArrow is true', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', showArrow: true },
    });
    // Arrow is a stroked bezier path
    expect(svg).toMatch(/<path[^>]*stroke="#FF0000"[^>]*stroke-width/);
  });

  test('arrow is omitted when showArrow is false', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', showArrow: false },
    });
    // Should not contain a thick stroked path with the brand color
    expect(svg).not.toMatch(/stroke-width="24"/); // 4% of 600 = 24
  });

  test('frame is rendered when showFrame is true', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', showFrame: true },
    });
    // Frame is a stroked rect with the brand color
    expect(svg).toMatch(/stroke="#FF0000"[^>]*stroke-width="[0-9.]+"[^>]*fill="none"/);
  });

  test('frame is omitted when showFrame is false', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', showFrame: false },
    });
    // No stroke rects that match the frame pattern (thick stroke, fill=none)
    expect(svg).not.toMatch(/stroke="#FF0000"[^>]*stroke-width="[3-9]\."[^>]*fill="none"/);
  });

  test('SCAN ME overlay is rendered when showScanMe is true', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', showScanMe: true },
    });
    expect(svg).toContain('SCAN ME');
  });

  test('SCAN ME is omitted for brands with a center pictogram', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'telegram', showScanMe: true },
    });
    expect(svg).not.toContain('SCAN ME');
  });

  test('custom label overrides the brand label', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', customLabel: '@MyChannel' },
    });
    expect(svg).toContain('@MyChannel');
    expect(svg).not.toContain('>YouTube<');
  });

  test('custom color overrides the brand primary color', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube', customColor: '#00FF00' },
    });
    // The arrow uses the primary color — should now be green, not red
    expect(svg).toMatch(/stroke="#00FF00"/);
    expect(svg).not.toMatch(/stroke="#FF0000"/);
  });

  test('multi-QR poster includes the title', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      size: 800,
      promo: {
        ...basePromo,
        brand: 'youtube',
        multiQr: true,
        multiQrTitle: 'ПОДПИСАТЬСЯ',
        multiQrEntries: [
          { id: 'e1', brand: 'youtube', data: 'https://youtube.com', label: 'YouTube' },
          { id: 'e2', brand: 'telegram', data: 'https://t.me/test', label: 'Telegram' },
        ],
      },
    });
    expect(svg).toContain('ПОДПИСАТЬСЯ');
    expect(svg).toContain('YouTube');
    expect(svg).toContain('Telegram');
  });

  test('every brand preset generates a non-empty SVG', async () => {
    for (const b of PROMO_BRANDS) {
      const svg = await generatePromoSvg({
        ...svgOpts,
        promo: { ...basePromo, brand: b.id },
      });
      expect(svg.length).toBeGreaterThan(1000);
      expect(svg.startsWith('<svg')).toBe(true);
    }
  });

  test('SVG contains QR modules (rect elements)', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube' },
    });
    // The inner QR generates many small <rect> elements
    const rectCount = (svg.match(/<rect/g) || []).length;
    expect(rectCount).toBeGreaterThan(100);
  });

  test('gradient brands produce a linearGradient def', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'telegram' },
    });
    expect(svg).toContain('linearGradient');
    // QR gradient stops: start #7B3FEE, end darkened to #1B87C2 so the modules
    // stay scannable on the white card (the original #229ED9 end was too light).
    expect(svg).toContain('#7B3FEE');
    expect(svg).toContain('#1B87C2');
  });

  test('QR clipPath uses local coordinates of the translated group', async () => {
    const svg = await generatePromoSvg({
      ...svgOpts,
      promo: { ...basePromo, brand: 'youtube' },
    });
    // The <g clip-path="url(#clip-...)"> carries a translate() transform, so the
    // referenced clipPath rect must start at 0,0 in the group's local user space.
    // Absolute card coordinates here shifted the clip and cut the QR (and its
    // finder eyes) off the card — regression from c21322f.
    const clip = svg.match(/<clipPath id="clip-[^"]*"><rect x="([^"]*)" y="([^"]*)" width="([^"]*)" height="([^"]*)"/);
    expect(clip).not.toBeNull();
    expect(clip![1]).toBe('0');
    expect(clip![2]).toBe('0');
    expect(Number(clip![3])).toBeGreaterThan(0);
    expect(clip![3]).toBe(clip![4]);
  });
});
