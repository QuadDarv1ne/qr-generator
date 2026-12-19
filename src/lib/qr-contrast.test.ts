import { describe, it, expect } from 'bun:test';
import {
  relativeLuminance,
  contrastRatio,
  checkQRColorContrast,
  getQRForegroundColors,
  MIN_QR_CONTRAST,
} from './qr-contrast';
import { COLOR_PRESETS, COLOR_THEMES } from './qr-color-presets';
import type { QRColorSettings } from './qr-types';

const baseColors: QRColorSettings = {
  mode: 'solid',
  foregroundColor: '#000000',
  backgroundColor: '#ffffff',
  gradientType: 'linear',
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

describe('qr-contrast', () => {
  it('computes WCAG relative luminance', () => {
    // White is the brightest, black the darkest
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 5);
    // 3-digit hex is expanded
    expect(relativeLuminance('#FFF')).toBeCloseTo(1, 5);
  });

  it('computes contrast ratio bounds', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
    // Order does not matter
    expect(contrastRatio('#FF512F', '#FFFFFF')).toBeCloseTo(
      contrastRatio('#FFFFFF', '#FF512F'),
      10,
    );
  });

  it('collects foreground colors from all sources', () => {
    const gradient = getQRForegroundColors({
      ...baseColors,
      mode: 'gradient',
      gradientStartColor: '#111111',
      gradientEndColor: '#222222',
    });
    expect(gradient).toEqual(['#111111', '#222222']);

    const separate = getQRForegroundColors({
      ...baseColors,
      useSeparateDotColor: true,
      dotColor: '#333333',
      useSeparateEyeColor: true,
      eyeFrameColor: '#444444',
      eyeBallColor: '#555555',
    });
    expect(separate).toContain('#333333');
    expect(separate).toContain('#444444');
    expect(separate).toContain('#555555');
  });

  it('uses white as reference for transparent backgrounds', () => {
    const check = checkQRColorContrast({
      ...baseColors,
      transparentBackground: true,
      foregroundColor: '#FFD200', // 1.45:1 against white
    });
    expect(check.background).toBe('#ffffff');
    expect(check.ok).toBe(false);
  });

  it('flags known-unscannable light colors', () => {
    // Measured with jsQR: #D38312 (2.99:1) does not decode
    const check = checkQRColorContrast({
      ...baseColors,
      foregroundColor: '#D38312',
    });
    expect(check.ok).toBe(false);
    expect(check.worst).toBe('#D38312');
  });

  it('passes known-scannable dark colors', () => {
    // Measured with jsQR: #FF512F (3.25:1) decodes
    const check = checkQRColorContrast({
      ...baseColors,
      foregroundColor: '#FF512F',
    });
    expect(check.ok).toBe(true);
  });

  it('every built-in preset is scannable by contrast', () => {
    const all = [
      ...COLOR_PRESETS,
      ...COLOR_THEMES.flatMap((theme) => theme.presets),
    ];
    expect(all.length).toBeGreaterThan(10);
    for (const preset of all) {
      if (preset.mode === 'gradient') {
        const check = checkQRColorContrast({
          ...baseColors,
          mode: 'gradient',
          gradientStartColor: preset.gradientStartColor!,
          gradientEndColor: preset.gradientEndColor!,
        });
        expect(check.ok).toBe(true);
      } else {
        // Dark-on-light presets: foreground must contrast with its background.
        // Light-background presets ("Ночь", "Пастель") are validated in the
        // reverse direction — the dark modules are still the foreground.
        const check = checkQRColorContrast({
          ...baseColors,
          foregroundColor: preset.foregroundColor!,
          backgroundColor: preset.backgroundColor!,
        });
        expect(check.ok).toBe(true);
      }
    }
  });
});
