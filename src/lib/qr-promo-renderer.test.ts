import { describe, test, expect } from 'bun:test';
import sharp from 'sharp';
import jsQR from 'jsqr';
import {
  resolveBrand,
  buildInnerColors,
  getPromoBrand,
  getPromoAccentColor,
} from './qr-promo-renderer';
import { generateQRSVG } from './qr-renderer';
import { PROMO_BRANDS, DEFAULT_PROMO_SETTINGS } from './qr-types';
import type { PromoSettings } from './qr-types';
import { checkQRColorContrast, MIN_QR_CONTRAST } from './qr-contrast';

describe('promo brand resolution', () => {
  test('youtube preset is the default brand', () => {
    const promo: PromoSettings = { ...DEFAULT_PROMO_SETTINGS, enabled: true };
    const brand = resolveBrand(promo);
    expect(brand.id).toBe('youtube');
    expect(brand.primaryColor).toBe('#FF0000');
    expect(brand.label).toBe('YouTube');
  });

  test('customLabel overrides the brand label', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'youtube',
      customLabel: '@MyChannel',
    };
    expect(resolveBrand(promo).label).toBe('@MyChannel');
  });

  test('customSubtitle overrides the brand subtitle', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'maestro7it',
      customSubtitle: 'Coding School',
    };
    expect(resolveBrand(promo).subtitle).toBe('Coding School');
  });

  test('customColor overrides the brand primary color', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'youtube',
      customColor: '#00FF00',
    };
    expect(resolveBrand(promo).primaryColor).toBe('#00FF00');
  });

  test('telegram preset keeps its gradient settings', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'telegram',
    };
    const brand = resolveBrand(promo);
    expect(brand.useGradient).toBe(true);
    expect(brand.gradientStartColor).toBe('#7B3FEE');
    expect(brand.gradientEndColor).toBe('#229ED9');
    expect(brand.centerLogoKey).toBe('telegram');
  });

  test('tbank preset has subtitle', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'tbank',
    };
    expect(resolveBrand(promo).subtitle).toBe('Перевод по СБП');
    expect(resolveBrand(promo).primaryColor).toBe('#FFDD2D');
  });

  test('vkvideo preset has two-color label', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'vkvideo',
    };
    const brand = resolveBrand(promo);
    expect(brand.secondaryColor).toBe('#FF3344');
    expect(brand.secondaryWord).toBe('Video');
  });

  test('unknown brand falls back to the first preset', () => {
    const promo = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'unknown-brand' as never,
    };
    expect(resolveBrand(promo).id).toBe(PROMO_BRANDS[0].id);
  });

  test('all 22+ brand presets have unique ids', () => {
    const ids = PROMO_BRANDS.map((b) => b.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(22);
  });

  test('every brand has a primary color', () => {
    for (const b of PROMO_BRANDS) {
      expect(b.primaryColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(b.hint.length).toBeGreaterThan(0);
    }
  });

  test('gradient brands always have both gradient colors', () => {
    for (const b of PROMO_BRANDS) {
      if (b.useGradient) {
        expect(b.gradientStartColor).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(b.gradientEndColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      }
    }
  });
});

describe('buildInnerColors', () => {
  test('solid brand returns solid color settings', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'youtube',
    };
    const colors = buildInnerColors(promo);
    expect(colors.mode).toBe('solid');
    expect(colors.foregroundColor).toBe('#FF0000');
    expect(colors.backgroundColor).toBe('#FFFFFF');
  });

  test('gradient brand returns gradient color settings', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'telegram',
    };
    const colors = buildInnerColors(promo);
    expect(colors.mode).toBe('gradient');
    expect(colors.gradientStartColor).toBe('#7B3FEE');
    // Darkened gradient end (qrGradientEnd) so the code stays scannable on the
    // white card — the original #229ED9 was too light for reliable decoding.
    expect(colors.gradientEndColor).toBe('#1B87C2');
    expect(colors.gradientType).toBe('linear');
  });

  test('custom color overrides the inner color', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'youtube',
      customColor: '#123456',
    };
    const colors = buildInnerColors(promo);
    expect(colors.foregroundColor).toBe('#123456');
    expect(colors.mode).toBe('solid');
  });

  test('inner background is always white', () => {
    for (const b of PROMO_BRANDS) {
      const promo: PromoSettings = {
        ...DEFAULT_PROMO_SETTINGS,
        enabled: true,
        brand: b.id,
      };
      expect(buildInnerColors(promo).backgroundColor).toBe('#FFFFFF');
    }
  });

  test('every brand QR color is scannable on the white card', () => {
    // Regression: light brand colors (T-Bank yellow, ORCID green, X white,
    // light gradient ends) merged with the white poster card and broke
    // decoding. Every brand's effective QR colors must clear MIN_QR_CONTRAST.
    for (const b of PROMO_BRANDS) {
      const promo: PromoSettings = {
        ...DEFAULT_PROMO_SETTINGS,
        enabled: true,
        brand: b.id,
      };
      const check = checkQRColorContrast(buildInnerColors(promo));
      expect(check.ok).toBe(true);
      expect(check.min).toBeGreaterThanOrEqual(MIN_QR_CONTRAST);
    }
  });
});

describe('getPromoBrand / getPromoAccentColor', () => {
  test('getPromoBrand returns the brand object', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'github',
    };
    expect(getPromoBrand(promo).id).toBe('github');
  });

  test('getPromoAccentColor prefers customColor', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'youtube',
      customColor: '#ABCDEF',
    };
    expect(getPromoAccentColor(promo)).toBe('#ABCDEF');
  });

  test('getPromoAccentColor returns gradient start for gradient brands', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'telegram',
    };
    expect(getPromoAccentColor(promo)).toBe('#7B3FEE');
  });

  test('getPromoAccentColor returns primary for solid brands', () => {
    const promo: PromoSettings = {
      ...DEFAULT_PROMO_SETTINGS,
      enabled: true,
      brand: 'orcid',
    };
    expect(getPromoAccentColor(promo)).toBe('#A6CE39');
  });
});

describe('promo inner QR scanability (jsQR)', () => {
  // The inner QR (brand colors on the white card, without poster decorations)
  // is what phones actually scan. Rasterize it exactly like /api/qr does and
  // decode with jsQR — regression guard for light brand colors.
  const decodeInner = async (brand: PromoSettings['brand']): Promise<string | null> => {
    const promo: PromoSettings = { ...DEFAULT_PROMO_SETTINGS, enabled: true, brand };
    const svg = await generateQRSVG({
      data: 'https://example.com',
      size: 1024,
      colors: buildInnerColors(promo),
      dotShape: 'square',
      eyeFrame: 'square',
      eyeBall: 'square',
      errorCorrection: 'H',
      margin: 1024 * 0.08,
    });
    const png = await sharp(Buffer.from(svg), { density: 144 })
      .resize(1024, 1024)
      .png()
      .toBuffer();
    const { data, info } = await sharp(png).raw().ensureAlpha().toBuffer({ resolveWithObject: true });
    const code = jsQR(new Uint8ClampedArray(data), info.width, info.height);
    return code ? code.data : null;
  };

  // Every brand's inner QR must decode — light colors (T-Bank yellow, ORCID
  // green, X white) merged with the white card and broke scanning.
  for (const b of PROMO_BRANDS) {
    test(`${b.id} inner QR decodes`, async () => {
      expect(await decodeInner(b.id)).toBe('https://example.com');
    });
  }
});
