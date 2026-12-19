import type { QRColorSettings } from './qr-types';

/**
 * Minimum contrast ratio between QR modules and the background for reliable
 * scanning. Real decoders binarize by luminance: colors below ~3:1 against
 * the background merge with it. The threshold was measured empirically with
 * jsQR: #FF512F (3.25:1) decodes, #D38312 (2.99:1) does not.
 */
export const MIN_QR_CONTRAST = 3.1;

/** WCAG relative luminance of a hex color (#RGB or #RRGGBB). */
export function relativeLuminance(hex: string): number {
  const normalized = normalizeHex(hex);
  const channels = [0, 2, 4].map((i) => {
    const value = parseInt(normalized.slice(i + 1, i + 3), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/** WCAG contrast ratio between two hex colors (1..21). */
export function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA);
  const lb = relativeLuminance(hexB);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * All colors that end up as dark (foreground) modules of the QR code:
 * the main fill, gradient stops and optional separate dot / eye colors.
 */
export function getQRForegroundColors(colors: QRColorSettings): string[] {
  const out: string[] = [];
  if (colors.mode === 'gradient') {
    out.push(colors.gradientStartColor || '#000000');
    out.push(colors.gradientEndColor || '#000000');
  } else {
    out.push(colors.foregroundColor || '#000000');
  }
  if (colors.useSeparateDotColor && colors.dotColor) out.push(colors.dotColor);
  if (colors.useSeparateEyeColor) {
    if (colors.eyeFrameColor) out.push(colors.eyeFrameColor);
    if (colors.eyeBallColor) out.push(colors.eyeBallColor);
  }
  return out;
}

export interface QRContrastCheck {
  /** Effective background color (white for transparent backgrounds). */
  background: string;
  /** Lowest contrast ratio among foreground colors. */
  min: number;
  /** The color with the lowest contrast (null when no colors found). */
  worst: string | null;
  /** True when every foreground color passes MIN_QR_CONTRAST. */
  ok: boolean;
}

/**
 * Checks whether the current QR color settings produce a scannable code.
 * A transparent background is rendered against white on screen and paper,
 * so white is used as the reference.
 */
export function checkQRColorContrast(colors: QRColorSettings): QRContrastCheck {
  const background =
    !colors.transparentBackground && colors.backgroundColor
      ? colors.backgroundColor
      : '#ffffff';
  let min = Number.POSITIVE_INFINITY;
  let worst: string | null = null;
  for (const color of getQRForegroundColors(colors)) {
    const ratio = contrastRatio(color, background);
    if (ratio < min) {
      min = ratio;
      worst = color;
    }
  }
  return { background, min, worst, ok: min >= MIN_QR_CONTRAST };
}

function normalizeHex(hex: string): string {
  let value = hex.trim().replace('#', '');
  if (value.length === 3) {
    value = value
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (value.length !== 6 || /[^0-9a-fA-F]/.test(value)) return '#000000';
  return `#${value}`;
}
