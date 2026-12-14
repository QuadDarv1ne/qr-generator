import { describe, test, expect } from 'bun:test';
import {
  resolveBrand,
  buildInnerColors,
  getPromoBrand,
  getPromoAccentColor,
} from './qr-promo-renderer';
import { PROMO_BRANDS, DEFAULT_PROMO_SETTINGS } from './qr-types';
import type { PromoSettings } from './qr-types';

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
    expect(colors.gradientEndColor).toBe('#229ED9');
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
