/**
 * Promo / Branded QR poster renderer.
 *
 * Composes a square poster (default 1080×1080) with:
 *  - black background
 *  - white rounded card containing the actual QR code (colored)
 *  - "SCAN ME" overlay in the center with corner brackets
 *  - curved arrow on the left pointing to the QR card
 *  - brand label at the bottom (handwriting or bold font)
 *  - optional center avatar / brand logo
 *
 * The poster is drawn on a canvas in the browser. The inner QR is produced
 * with the existing `renderQRToCanvas` from `qr-renderer.ts`.
 */

import { renderQRToCanvas } from './qr-renderer';
import { PROMO_BRANDS } from './qr-types';
import type {
  PromoSettings,
  QRColorSettings,
  DotShape,
  EyeFrameShape,
  EyeBallShape,
  ErrorCorrectionLevel,
  LogoShape,
  PromoBrand,
} from './qr-types';

/**
 * Handwriting font family for promo labels.
 *
 * The font is loaded by `next/font` (see `app/layout.tsx`) and exposed as the
 * `--font-caveat` CSS variable, because the generated family name is hashed.
 * Canvas `ctx.font` cannot resolve CSS variables, so the resolved name is read
 * from the document and a plain "Caveat" fallback is used outside the browser.
 */
export function handwritingFontFamily(): string {
  const fallback = '"Caveat", "Pacifico", cursive';
  if (typeof document === 'undefined') return fallback;
  const resolved = getComputedStyle(document.documentElement)
    .getPropertyValue('--font-caveat')
    .trim()
    .replace(/['"]/g, '');
  return resolved ? `${resolved}, ${fallback}` : fallback;
}

export interface PromoRenderOptions {
  data: string;
  /** Outer poster size in pixels (square) */
  size: number;
  /** Brand preset + overrides from the store */
  promo: PromoSettings;
  /** Inner QR design (taken from the global QR store) */
  colors: QRColorSettings;
  dotShape: DotShape;
  eyeFrame: EyeFrameShape;
  eyeBall: EyeBallShape;
  errorCorrection: ErrorCorrectionLevel;
  /** Margin of the inner QR, in % of inner card size (0..20) */
  marginPct: number;
  /** Optional logo image data URL drawn in the inner QR (uses the global logo) */
  logo?: string | null;
  logoSize?: number;
  logoShape?: LogoShape;
}

interface ResolvedBrand {
  label: string;
  subtitle?: string;
  primaryColor: string;
  secondaryColor?: string;
  secondaryWord?: string;
  useGradient?: boolean;
  gradientStartColor?: string;
  gradientEndColor?: string;
  qrColor?: string;
  qrGradientStart?: string;
  qrGradientEnd?: string;
  centerLogoKey?: 'telegram' | 'max' | 'whatsapp' | 'none';
}

/** Resolve the effective brand settings from the preset + user overrides */
export function resolveBrand(promo: PromoSettings): ResolvedBrand {
  const base = PROMO_BRANDS.find((b) => b.id === promo.brand) ?? PROMO_BRANDS[0];
  const result: ResolvedBrand = { ...base };
  // Older history snapshots may omit these string fields.
  const customLabel = typeof promo.customLabel === 'string' ? promo.customLabel : '';
  const customSubtitle = typeof promo.customSubtitle === 'string' ? promo.customSubtitle : '';
  if (customLabel.trim()) result.label = customLabel.trim();
  if (customSubtitle.trim()) result.subtitle = customSubtitle.trim();
  if (promo.customColor) result.primaryColor = promo.customColor;
  return result;
}

/** Build the inner QR color settings from the brand */
export function buildInnerColors(promo: PromoSettings): QRColorSettings {
  const brand = resolveBrand(promo);
  // Light brand colors (T-Bank yellow, ORCID green, X white) are invisible
  // to decoders on the white card — use the darkened qrColor/qrGradient
  // variants when present. An explicit customColor always wins.
  const useCustom = Boolean(promo.customColor);
  if (brand.useGradient && brand.gradientStartColor && brand.gradientEndColor) {
    const start = useCustom ? brand.gradientStartColor : brand.qrGradientStart ?? brand.gradientStartColor;
    const end = useCustom ? brand.gradientEndColor : brand.qrGradientEnd ?? brand.gradientEndColor;
    return {
      mode: 'gradient',
      foregroundColor: start,
      backgroundColor: '#FFFFFF',
      gradientType: 'linear',
      gradientStartColor: start,
      gradientEndColor: end,
      gradientRotation: 135,
      useSeparateDotColor: false,
      dotColor: start,
      transparentBackground: false,
      useSeparateEyeColor: false,
      eyeFrameColor: start,
      eyeBallColor: end,
    };
  }
  const solid = useCustom ? brand.primaryColor : brand.qrColor ?? brand.primaryColor;
  return {
    mode: 'solid',
    foregroundColor: solid,
    backgroundColor: '#FFFFFF',
    gradientType: 'linear',
    gradientStartColor: solid,
    gradientEndColor: solid,
    gradientRotation: 0,
    useSeparateDotColor: false,
    dotColor: solid,
    transparentBackground: false,
    useSeparateEyeColor: false,
    eyeFrameColor: solid,
    eyeBallColor: solid,
  };
}

/* ------------------------------------------------------------------ */
/* Drawing helpers                                                     */
/* ------------------------------------------------------------------ */

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Draw a thick curved arrow on the left side of the poster pointing to the
 * top-left area of the QR card. The arrow follows the look of the reference
 * posters: a smooth bezier body with a triangular arrow head.
 *
 * The tip sits ~3% of the poster width to the left of the card, so the
 * arrow visually "points at" the card without overlapping it.
 */
function drawCurvedArrow(
  ctx: CanvasRenderingContext2D,
  posterSize: number,
  cardX: number,
  cardY: number,
  color: string
) {
  // Geometry constants relative to poster size
  const W = posterSize;
  const startX = W * 0.07;
  const startY = W * 0.82;
  // Tip sits ~3% to the left of the card, at vertical 12% from the card's top
  const tipX = cardX - W * 0.03;
  const tipY = cardY + W * 0.12;
  // Control points produce a smooth S-curve from bottom-left up to upper-left
  const cp1X = W * 0.015;
  const cp1Y = W * 0.5;
  const cp2X = W * 0.18;
  const cp2Y = cardY - W * 0.04;

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  // Arrow body — cubic bezier drawn as a thick stroke (cap round) for smooth edges.
  ctx.lineWidth = W * 0.040;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, tipX, tipY);
  ctx.stroke();

  // Arrow head — filled triangle pointing along the tangent at the tip.
  const headLen = W * 0.10;
  const headW = W * 0.075;
  const angle = Math.atan2(tipY - cp2Y, tipX - cp2X);
  ctx.beginPath();
  ctx.moveTo(tipX + Math.cos(angle) * headLen, tipY + Math.sin(angle) * headLen);
  ctx.lineTo(
    tipX + Math.cos(angle + Math.PI / 2) * headW * 0.5,
    tipY + Math.sin(angle + Math.PI / 2) * headW * 0.5
  );
  ctx.lineTo(
    tipX - Math.cos(angle + Math.PI / 2) * headW * 0.5,
    tipY - Math.sin(angle + Math.PI / 2) * headW * 0.5
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draw the "SCAN ME" overlay in the center of the inner QR card.
 * A white rounded rectangle with the text "SCAN ME" and four corner brackets
 * around it (L-shaped marks). A subtle shadow lifts the badge off the QR.
 */
function drawScanMeOverlay(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  innerSize: number
) {
  const boxW = innerSize * 0.36;
  const boxH = innerSize * 0.15;
  const boxX = cx - boxW / 2;
  const boxY = cy - boxH / 2;

  ctx.save();
  // Drop shadow under the badge
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = innerSize * 0.018;
  ctx.shadowOffsetY = innerSize * 0.006;
  // White background
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, boxX, boxY, boxW, boxH, boxH * 0.2);
  ctx.fill();
  // Clear shadow for subsequent drawing
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Text "SCAN ME"
  ctx.fillStyle = '#000000';
  ctx.font = `bold ${Math.round(boxH * 0.44)}px "Geist", "Inter", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SCAN ME', cx, cy);

  // Corner brackets (four L-shapes) — thicker and a touch further from the box
  const bracketLen = boxW * 0.14;
  const bracketOffset = boxW * 0.05;
  const bracketThick = Math.max(2.5, innerSize * 0.008);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = bracketThick;
  ctx.lineCap = 'round';

  const corners: [number, number, number, number][] = [
    // x, y, dirX, dirY (directions the L opens toward)
    [boxX - bracketOffset, boxY - bracketOffset, 1, 1], // top-left
    [boxX + boxW + bracketOffset, boxY - bracketOffset, -1, 1], // top-right
    [boxX - bracketOffset, boxY + boxH + bracketOffset, 1, -1], // bottom-left
    [boxX + boxW + bracketOffset, boxY + boxH + bracketOffset, -1, -1], // bottom-right
  ];
  for (const [px, py, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(px + dx * bracketLen, py);
    ctx.lineTo(px, py);
    ctx.lineTo(px, py + dy * bracketLen);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw a simple brand pictogram in the center (Telegram paper plane,
 * MAX wordmark, WhatsApp handset). Used when brand.centerLogoKey is set
 * and no custom avatar.
 */
function drawCenterPictogram(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  innerSize: number,
  key: 'telegram' | 'max' | 'whatsapp',
  color: string
) {
  // Keep the pictogram circle small so it does not cover critical QR modules
  // (a circle at 0.18*cardSize covers ~12.6% of the QR area and breaks
  // decoding even at EC=H — verified empirically).
  const r = innerSize * 0.12;
  ctx.save();
  // White circular background
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  if (key === 'telegram') {
    // Telegram paper plane (simplified)
    ctx.fillStyle = color;
    const scale = r * 0.9;
    ctx.beginPath();
    // Triangle pointing right-up
    ctx.moveTo(cx - scale * 0.55, cy + scale * 0.05);
    ctx.lineTo(cx + scale * 0.55, cy - scale * 0.35);
    ctx.lineTo(cx + scale * 0.55, cy + scale * 0.05);
    ctx.lineTo(cx + scale * 0.1, cy + scale * 0.45);
    ctx.lineTo(cx - scale * 0.2, cy + scale * 0.15);
    ctx.closePath();
    ctx.fill();
    // Inner fold
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(cx - scale * 0.55, cy + scale * 0.05);
    ctx.lineTo(cx + scale * 0.1, cy + scale * 0.45);
    ctx.lineTo(cx - scale * 0.2, cy + scale * 0.15);
    ctx.closePath();
    ctx.fill();
    // Re-draw the right tip
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx + scale * 0.1, cy + scale * 0.45);
    ctx.lineTo(cx + scale * 0.55, cy + scale * 0.05);
    ctx.lineTo(cx + scale * 0.25, cy + scale * 0.25);
    ctx.closePath();
    ctx.fill();
  } else if (key === 'max') {
    // MAX wordmark — just text inside the circle
    ctx.fillStyle = color;
    ctx.font = `bold ${Math.round(r * 0.7)}px "Geist", "Inter", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MAX', cx, cy);
  } else if (key === 'whatsapp') {
    // WhatsApp handset icon — simplified
    ctx.fillStyle = color;
    const scale = r * 0.95;
    // Phone body (rounded teardrop)
    ctx.beginPath();
    ctx.moveTo(cx - scale * 0.35, cy + scale * 0.35);
    ctx.quadraticCurveTo(cx - scale * 0.55, cy + scale * 0.15, cx - scale * 0.45, cy - scale * 0.15);
    ctx.quadraticCurveTo(cx - scale * 0.35, cy - scale * 0.5, cx, cy - scale * 0.5);
    ctx.quadraticCurveTo(cx + scale * 0.45, cy - scale * 0.45, cx + scale * 0.5, cy - scale * 0.05);
    ctx.quadraticCurveTo(cx + scale * 0.5, cy + scale * 0.45, cx + scale * 0.05, cy + scale * 0.45);
    ctx.quadraticCurveTo(cx - scale * 0.15, cy + scale * 0.5, cx - scale * 0.35, cy + scale * 0.35);
    ctx.closePath();
    ctx.fill();
    // White phone receiver inside
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(cx - scale * 0.2, cy - scale * 0.05);
    ctx.quadraticCurveTo(cx - scale * 0.15, cy - scale * 0.25, cx + scale * 0.05, cy - scale * 0.25);
    ctx.quadraticCurveTo(cx + scale * 0.2, cy - scale * 0.2, cx + scale * 0.15, cy - scale * 0.05);
    ctx.quadraticCurveTo(cx + scale * 0.05, cy + scale * 0.1, cx - scale * 0.1, cy + scale * 0.05);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draw a circular avatar image in the center of the QR card (Telegram-style
 * "channel with avatar" posters).
 */
function drawCenterAvatar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  innerSize: number,
  avatarDataUrl: string
): Promise<void> {
  const r = innerSize * 0.20;
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.save();
      // White ring
      ctx.beginPath();
      ctx.arc(cx, cy, r + innerSize * 0.015, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      // Clip to circle and draw avatar
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      resolve();
    };
    img.onerror = () => resolve();
    img.src = avatarDataUrl;
  });
}

/**
 * Draw the brand label at the bottom of the poster.
 * Supports splitting the label into two colors when `secondaryWord` is set
 * (e.g. "VK Video" → "VK" in primary, "Video" in secondary).
 */
function drawBrandLabel(
  ctx: CanvasRenderingContext2D,
  posterSize: number,
  brand: ResolvedBrand,
  fontStyle: 'handwriting' | 'bold'
) {
  if (!brand.label) return;

  const cx = posterSize / 2;
  const baseY = posterSize * 0.88;

  // Subtitle (smaller, above main label)
  if (brand.subtitle) {
    ctx.save();
    ctx.fillStyle = brand.primaryColor;
    ctx.font = `${Math.round(posterSize * 0.028)}px "Geist", "Inter", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brand.subtitle, cx, baseY - posterSize * 0.065);
    ctx.restore();
  }

  const fontFamily =
    fontStyle === 'handwriting'
      ? handwritingFontFamily()
      : '"Geist", "Inter", system-ui, sans-serif';
  const fontWeight = fontStyle === 'handwriting' ? '600' : '800';
  const fontSize = posterSize * (fontStyle === 'handwriting' ? 0.085 : 0.062);

  ctx.save();
  ctx.font = `${fontWeight} ${Math.round(fontSize)}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (brand.secondaryColor && brand.secondaryWord) {
    // Two-color label — split around the secondary word
    const word = brand.secondaryWord;
    const fullLabel = brand.label;
    const idx = fullLabel.lastIndexOf(word);
    if (idx >= 0) {
      const before = fullLabel.slice(0, idx);
      const after = fullLabel.slice(idx + word.length);
      // Measure widths
      const wBefore = ctx.measureText(before).width;
      const wWord = ctx.measureText(word).width;
      const wAfter = ctx.measureText(after).width;
      const totalW = wBefore + wWord + wAfter;
      const startX = cx - totalW / 2;

      ctx.fillStyle = brand.primaryColor;
      ctx.textAlign = 'left';
      ctx.fillText(before, startX, baseY);

      ctx.fillStyle = brand.secondaryColor;
      ctx.fillText(word, startX + wBefore, baseY);

      ctx.fillStyle = brand.primaryColor;
      ctx.fillText(after, startX + wBefore + wWord, baseY);
    } else {
      ctx.fillStyle = brand.primaryColor;
      ctx.textAlign = 'center';
      ctx.fillText(brand.label, cx, baseY);
    }
  } else {
    ctx.fillStyle = brand.primaryColor;
    ctx.fillText(brand.label, cx, baseY);
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Main poster renderer                                                */
/* ------------------------------------------------------------------ */

/**
 * Render a single branded QR card (white rounded square with the QR inside,
 * optional center overlay, optional frame). Used both by the single-poster
 * mode and the multi-QR poster mode.
 */
async function drawSingleCard(
  ctx: CanvasRenderingContext2D,
  opts: {
    cardX: number;
    cardY: number;
    cardSize: number;
    posterSize: number;
    data: string;
    brand: ResolvedBrand;
    innerColors: QRColorSettings;
    dotShape: DotShape;
    eyeFrame: EyeFrameShape;
    eyeBall: EyeBallShape;
    errorCorrection: ErrorCorrectionLevel;
    marginPct: number;
    logo?: string | null;
    logoSize?: number;
    logoShape?: LogoShape;
    showScanMe: boolean;
    showFrame: boolean;
    centerAvatar: string | null;
  }
): Promise<void> {
  const {
    cardX,
    cardY,
    cardSize,
    posterSize,
    data,
    brand,
    innerColors,
    dotShape,
    eyeFrame,
    eyeBall,
    errorCorrection,
    marginPct,
    logo,
    logoSize,
    logoShape,
    showScanMe,
    showFrame,
    centerAvatar,
  } = opts;

  // Drop shadow under the card
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = posterSize * 0.025;
  ctx.shadowOffsetY = posterSize * 0.008;
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, cardX, cardY, cardSize, cardSize, posterSize * 0.035);
  ctx.fill();
  ctx.restore();

  // Inner QR
  const innerCanvas = document.createElement('canvas');
  const innerPad = cardSize * 0.05;
  const innerDrawSize = cardSize - innerPad * 2;
  await renderQRToCanvas(innerCanvas, {
    data,
    size: innerDrawSize,
    colors: innerColors,
    dotShape,
    eyeFrame,
    eyeBall,
    errorCorrection,
    logo: logo ?? null,
    logoSize: logoSize ?? 22,
    logoShape: logoShape ?? 'rounded',
    margin: innerDrawSize * (marginPct / 100),
  });

  // Composite inner canvas, clipped to rounded rect
  ctx.save();
  roundRect(ctx, cardX + innerPad, cardY + innerPad, innerDrawSize, innerDrawSize, posterSize * 0.018);
  ctx.clip();
  ctx.drawImage(innerCanvas, cardX + innerPad, cardY + innerPad, innerDrawSize, innerDrawSize);
  ctx.restore();

  // Optional colored frame around the card
  if (showFrame) {
    const frameColor = brand.useGradient
      ? brand.gradientStartColor ?? brand.primaryColor
      : brand.primaryColor;
    const frameThick = Math.max(2, posterSize * 0.006);
    ctx.save();
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = frameThick;
    roundRect(
      ctx,
      cardX + frameThick / 2,
      cardY + frameThick / 2,
      cardSize - frameThick,
      cardSize - frameThick,
      posterSize * 0.035
    );
    ctx.stroke();
    ctx.restore();
  }

  // Center overlay
  const centerCX = cardX + cardSize / 2;
  const centerCY = cardY + cardSize / 2;
  if (centerAvatar) {
    await drawCenterAvatar(ctx, centerCX, centerCY, cardSize, centerAvatar);
  } else if (brand.centerLogoKey && brand.centerLogoKey !== 'none') {
    drawCenterPictogram(
      ctx,
      centerCX,
      centerCY,
      cardSize,
      brand.centerLogoKey,
      brand.useGradient ? brand.gradientStartColor ?? brand.primaryColor : brand.primaryColor
    );
  } else if (showScanMe) {
    drawScanMeOverlay(ctx, centerCX, centerCY, cardSize);
  }
}

/**
 * Render the multi-QR poster: a vertical stack of branded QR cards, each with
 * its own brand color, label and a small data caption. An optional title is
 * drawn at the top.
 */
async function drawMultiQrPoster(
  ctx: CanvasRenderingContext2D,
  opts: {
    posterSize: number;
    promo: PromoSettings;
    dotShape: DotShape;
    eyeFrame: EyeFrameShape;
    eyeBall: EyeBallShape;
    errorCorrection: ErrorCorrectionLevel;
    marginPct: number;
    logo?: string | null;
    logoSize?: number;
    logoShape?: LogoShape;
  }
): Promise<void> {
  const { posterSize: W, promo, dotShape, eyeFrame, eyeBall, errorCorrection, marginPct, logo, logoSize, logoShape } = opts;
  const entries = (Array.isArray(promo.multiQrEntries) ? promo.multiQrEntries : []).filter(
    (e) => e && typeof e.data === 'string' && e.data.length >= 2
  );
  if (entries.length === 0) return;

  // Title at the top (optional)
  const multiQrTitle = typeof promo.multiQrTitle === 'string' ? promo.multiQrTitle : '';
  let topY = W * 0.04;
  if (multiQrTitle.trim()) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.round(W * 0.045)}px "Geist", "Inter", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(multiQrTitle.trim(), W / 2, topY);
    ctx.restore();
    topY += W * 0.07;
  } else {
    topY = W * 0.05;
  }

  // Layout: stack of cards, each followed by a label.
  // Available vertical space: W - topY - W*0.04 (bottom margin)
  const bottomMargin = W * 0.04;
  const availableH = W - topY - bottomMargin;
  const maxCards = Math.min(entries.length, 6);
  // Each card gets a slot: card + small gap + label + slot gap
  const slotGap = W * 0.015;
  const labelGap = W * 0.005;
  const labelH = W * 0.04;
  const totalSlotsH = availableH - slotGap * (maxCards - 1);
  const slotH = totalSlotsH / maxCards;
  const cardH = slotH - labelH - labelGap;
  // Cards are horizontally centered and square (use cardH for both dims)
  const cardW = cardH;
  const cardX = (W - cardW) / 2;

  for (let i = 0; i < maxCards; i++) {
    const entry = entries[i];
    const slotY = topY + i * (slotH + slotGap);
    const cardY = slotY;
    // Build a per-entry promo settings so resolveBrand / buildInnerColors work
    const entryPromo: PromoSettings = {
      ...promo,
      brand: entry.brand,
      customColor: null, // use brand color for each entry
      customLabel: entry.label,
    };
    const entryBrand = resolveBrand(entryPromo);
    const entryColors = buildInnerColors(entryPromo);

    // Card (no center avatar in multi-QR mode; brand pictogram / SCAN ME ok)
    await drawSingleCard(ctx, {
      cardX,
      cardY,
      cardSize: cardW,
      posterSize: W,
      data: entry.data,
      brand: entryBrand,
      innerColors: entryColors,
      dotShape,
      eyeFrame,
      eyeBall,
      errorCorrection,
      marginPct,
      logo: null,
      logoSize,
      logoShape,
      showScanMe: promo.showScanMe && (!entryBrand.centerLogoKey || entryBrand.centerLogoKey === 'none'),
      showFrame: promo.showFrame,
      centerAvatar: null,
    });

    // Label below the card (brand name, handwriting font)
    const label = entry.label.trim() || entryBrand.label || entry.brand;
    if (label && promo.showLabel) {
      ctx.save();
      const family = promo.fontStyle === 'handwriting'
        ? handwritingFontFamily()
        : '"Geist", "Inter", system-ui, sans-serif';
      const weight = promo.fontStyle === 'handwriting' ? '600' : '700';
      const fontSize = W * (promo.fontStyle === 'handwriting' ? 0.05 : 0.038);
      ctx.font = `${weight} ${Math.round(fontSize)}px ${family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = entryBrand.useGradient
        ? entryBrand.gradientStartColor ?? entryBrand.primaryColor
        : entryBrand.primaryColor;
      ctx.fillText(label, W / 2, cardY + cardH + labelGap + labelH / 2);
      ctx.restore();
    }
  }
}

export async function renderPromoToCanvas(
  canvas: HTMLCanvasElement,
  options: PromoRenderOptions
): Promise<void> {
  const {
    data,
    size,
    promo,
    colors,
    dotShape,
    eyeFrame,
    eyeBall,
    errorCorrection,
    marginPct,
    logo,
    logoSize,
    logoShape,
  } = options;

  const brand = resolveBrand(promo);
  const innerColors = buildInnerColors(promo);

  // Pre-load the handwriting font so the brand label renders correctly.
  if (typeof document !== 'undefined' && document.fonts) {
    const handwriting = handwritingFontFamily();
    try {
      await document.fonts.load(`600 ${Math.round(size * 0.085)}px ${handwriting}`);
      await document.fonts.load(`700 ${Math.round(size * 0.085)}px ${handwriting}`);
    } catch {
      // Ignore font load errors — fall back to cursive
    }
  }

  // Resize canvas (multi-QR mode renders a portrait 4:5 poster)
  const isMulti =
    promo.multiQr &&
    Array.isArray(promo.multiQrEntries) &&
    promo.multiQrEntries.some((e) => e && typeof e.data === 'string' && e.data.length >= 2);
  const canvasW = size;
  const canvasH = isMulti ? Math.round(size * 1.25) : size;
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Не удалось получить контекст canvas');

  // Background
  ctx.fillStyle = promo.backgroundColor || '#000000';
  ctx.fillRect(0, 0, canvasW, canvasH);

  if (isMulti) {
    await drawMultiQrPoster(ctx, {
      posterSize: canvasW,
      promo,
      dotShape,
      eyeFrame,
      eyeBall,
      errorCorrection,
      marginPct,
      logo: logo ?? null,
      logoSize,
      logoShape,
    });
    return;
  }

  // Single-poster layout
  const cardSize = size * 0.62;
  const cardX = (size - cardSize) / 2;
  const cardY = size * 0.10;

  await drawSingleCard(ctx, {
    cardX,
    cardY,
    cardSize,
    posterSize: size,
    data,
    brand,
    innerColors,
    dotShape,
    eyeFrame,
    eyeBall,
    errorCorrection,
    marginPct,
    logo: logo ?? null,
    logoSize,
    logoShape,
    showScanMe: promo.showScanMe,
    showFrame: promo.showFrame,
    centerAvatar: promo.centerAvatar,
  });

  // Curved arrow on the left
  if (promo.showArrow) {
    drawCurvedArrow(
      ctx,
      size,
      cardX,
      cardY,
      brand.useGradient ? brand.gradientStartColor ?? brand.primaryColor : brand.primaryColor
    );
  }

  // Brand label at the bottom
  if (promo.showLabel) {
    drawBrandLabel(ctx, size, brand, promo.fontStyle);
  }
  // Silence unused-variable warning when colors is not read directly here
  void colors;
}

/**
 * Resolve the brand config from the promo settings (used by the panel to
 * preview the brand chip colors etc.).
 */
export function getPromoBrand(promo: PromoSettings): PromoBrand {
  return PROMO_BRANDS.find((b) => b.id === promo.brand) ?? PROMO_BRANDS[0];
}

/** Effective color used for the brand chip / arrow preview in the panel */
export function getPromoAccentColor(promo: PromoSettings): string {
  const brand = getPromoBrand(promo);
  if (promo.customColor) return promo.customColor;
  if (brand.useGradient && brand.gradientStartColor) return brand.gradientStartColor;
  return brand.primaryColor;
}
