import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { generatePromoSvg } from '@/lib/qr-promo-svg';
import { validateQRData } from '@/lib/qr-encoders';
import { PROMO_BRANDS } from '@/lib/qr-types';
import type {
  PromoBrandId,
  BrandFontStyle,
  DotShape,
  EyeFrameShape,
  EyeBallShape,
  ErrorCorrectionLevel,
} from '@/lib/qr-types';
import { z } from 'zod';

export const runtime = 'nodejs';

const DOT_SHAPES: DotShape[] = [
  'square', 'rounded', 'dots', 'classy', 'classy-rounded', 'diamond', 'star', 'extra-rounded',
  'triangle', 'hexagon', 'flower',
];
const EYE_FRAMES: EyeFrameShape[] = ['square', 'dot', 'rounded', 'extra-rounded', 'circle'];
const EYE_BALLS: EyeBallShape[] = ['square', 'dot', 'rounded', 'circle'];
const EC_LEVELS: ErrorCorrectionLevel[] = ['L', 'M', 'Q', 'H'];
const BRAND_IDS = PROMO_BRANDS.map((b) => b.id);

/** Only #RGB or #RRGGBB — 4/5/8-digit forms are not valid CSS colors. */
const isHexColor = (v: string | null): v is string =>
  !!v && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v);

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const pick = <T>(list: readonly T[], v: string | null, fallback: T): T =>
  list.includes(v as T) ? (v as T) : fallback;

const intParam = (sp: URLSearchParams, name: string, fallback: number, min: number, max: number) => {
  const parsed = parseInt(sp.get(name) || '', 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
};

const contentType = (format: 'png' | 'jpg' | 'svg') => {
  if (format === 'png') return 'image/png';
  if (format === 'jpg') return 'image/jpeg';
  return 'image/svg+xml; charset=utf-8';
};

async function svgToPng(svg: string, w: number, h: number): Promise<Buffer> {
  return sharp(Buffer.from(svg), { density: 144 })
    .resize(w, h)
    .png()
    .toBuffer();
}

async function svgToJpg(svg: string, w: number, h: number): Promise<Buffer> {
  return sharp(Buffer.from(svg), { density: 144 })
    .resize(w, h)
    .flatten({ background: '#000000' })
    .jpeg({ quality: 92 })
    .toBuffer();
}

/**
 * GET /api/promo?data=<data>&brand=youtube&format=png&size=1080
 *
 * Generates a branded promo poster for the given data.
 *
 * Query params:
 *   data       — QR content (required, min 2 chars)
 *   brand      — brand preset id (default: youtube). One of:
 *                youtube, rutube, vkvideo, vk, github, orcid, telegram,
 *                whatsapp, max, tbank, stepik, plvideo, taplink, discord,
 *                twitch, x, instagram, linkedin, facebook, tiktok, chess,
 *                maestro7it, custom
 *   size       — poster size in px (256..2048, default 1080)
 *   margin     — inner QR margin % (0..20, default 8)
 *   ec         — error correction L/M/Q/H (default H for posters)
 *   dotShape   — QR dot shape (default square)
 *   eyeFrame   — QR eye frame shape (default square)
 *   eyeBall    — QR eye ball shape (default square)
 *   format     — png | jpg | svg (default png)
 *   label      — custom label text (overrides brand label)
 *   subtitle   — custom subtitle (overrides brand subtitle)
 *   accent     — custom accent color #RRGGBB (overrides brand color)
 *   bg         — poster background color (default #000000)
 *   font       — handwriting | bold (default handwriting)
 *   scanMe     — 1/0 show SCAN ME overlay (default 1)
 *   arrow      — 1/0 show curved arrow (default 1)
 *   showLabel  — 1/0 show brand label (default 1)
 *   frame      — 1/0 show colored frame around QR card (default 0)
 *
 * Returns PNG/JPG/SVG.
 */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;

  const data = sp.get('data')?.trim();
  if (!data || data.length < 2) {
    return NextResponse.json(
      { error: 'Параметр "data" обязателен (минимум 2 символа)' },
      { status: 400 }
    );
  }

  const brandId = pick(BRAND_IDS, sp.get('brand'), 'youtube' as PromoBrandId);
  const size = intParam(sp, 'size', 1080, 256, 2048);
  const marginPct = intParam(sp, 'margin', 8, 0, 20);
  const ec = pick(EC_LEVELS, sp.get('ec'), 'H');
  const dotShape = pick(DOT_SHAPES, sp.get('dotShape'), 'square');
  const eyeFrame = pick(EYE_FRAMES, sp.get('eyeFrame'), 'square');
  const eyeBall = pick(EYE_BALLS, sp.get('eyeBall'), 'square');
  const format = (sp.get('format') === 'jpg' ? 'jpg' : sp.get('format') === 'svg' ? 'svg' : 'png') as 'png' | 'jpg' | 'svg';

  const customLabel = sp.get('label') ?? '';
  const customSubtitle = sp.get('subtitle') ?? '';
  const customColor = isHexColor(sp.get('accent')) ? sp.get('accent') : null;
  const backgroundColor = isHexColor(sp.get('bg')) ? sp.get('bg')! : '#000000';
  const fontStyle: BrandFontStyle = sp.get('font') === 'bold' ? 'bold' : 'handwriting';

  const showScanMe = sp.get('scanMe') !== '0';
  const showArrow = sp.get('arrow') !== '0';
  const showLabel = sp.get('showLabel') !== '0';
  const showFrame = sp.get('frame') === '1';

  // Validate QR data capacity
  const capacityError = validateQRData(data, ec);
  if (capacityError) {
    return NextResponse.json({ error: capacityError }, { status: 400 });
  }

  try {
    const svg = await generatePromoSvg({
      data,
      size,
      promo: {
        enabled: true,
        brand: brandId,
        customLabel,
        customSubtitle,
        customColor,
        showScanMe,
        showArrow,
        showLabel,
        showFrame,
        fontStyle,
        centerAvatar: null,
        backgroundColor,
        multiQr: false,
        multiQrEntries: [],
        multiQrTitle: '',
      },
      dotShape,
      eyeFrame,
      eyeBall,
      errorCorrection: ec,
      marginPct,
      logo: null,
      logoSize: 22,
      logoShape: 'rounded',
    });

    const body =
      format === 'png'
        ? new Uint8Array(await svgToPng(svg, size, size))
        : format === 'jpg'
          ? new Uint8Array(await svgToJpg(svg, size, size))
          : new TextEncoder().encode(svg);

    return new NextResponse(body, {
      headers: {
        'Content-Type': contentType(format),
        'Cache-Control': 'public, max-age=3600',
        'Content-Disposition': `inline; filename="promo-${brandId}.${format}"`,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Не удалось сгенерировать промо-постер', detail: String(err) },
      { status: 422 }
    );
  }
}

/**
 * POST /api/promo
 *
 * JSON body:
 *   data       — QR content (required, min 2 chars)
 *   brand      — brand preset id (default youtube)
 *   size       — poster size px (256..2048, default 1080)
 *   margin     — inner QR margin % (default 8)
 *   ec         — L/M/Q/H (default H)
 *   dotShape, eyeFrame, eyeBall — QR design (default square)
 *   format     — png | jpg | svg (default png)
 *   label      — custom label text
 *   subtitle   — custom subtitle
 *   accent     — custom accent color #RRGGBB
 *   bg         — poster background color (default #000000)
 *   font       — handwriting | bold (default handwriting)
 *   scanMe, arrow, showLabel — booleans (default true)
 *   frame      — boolean (default false)
 *   avatar     — data URL of a center avatar image (PNG/JPG/SVG/WEBP)
 *   multiQr    — boolean (default false) — render multi-QR poster
 *   multiQrTitle — string (optional, only when multiQr=true)
 *   entries    — array of { brand, data, label } (only when multiQr=true)
 *
 * Returns PNG/JPG/SVG.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Некорректный JSON в теле запроса' }, { status: 400 });
  }

  const schema = z.object({
    data: z.string().trim().min(2, 'Поле "data" обязательно (минимум 2 символа)').max(10000),
    brand: z.enum(BRAND_IDS as [string, ...string[]]).default('youtube'),
    size: z.number().int().min(256).max(2048).default(1080),
    margin: z.number().min(0).max(20).default(8),
    ec: z.enum(EC_LEVELS as [string, ...string[]]).default('H'),
    dotShape: z.enum(DOT_SHAPES as [string, ...string[]]).default('square'),
    eyeFrame: z.enum(EYE_FRAMES as [string, ...string[]]).default('square'),
    eyeBall: z.enum(EYE_BALLS as [string, ...string[]]).default('square'),
    format: z.enum(['png', 'jpg', 'svg']).default('png'),
    label: z.string().default(''),
    subtitle: z.string().default(''),
    accent: z.string().regex(HEX_COLOR_RE, 'Ожидается HEX-цвет вида #RRGGBB').nullable().optional(),
    bg: z.string().regex(HEX_COLOR_RE, 'Ожидается HEX-цвет вида #RRGGBB').default('#000000'),
    font: z.enum(['handwriting', 'bold']).default('handwriting'),
    scanMe: z.boolean().default(true),
    arrow: z.boolean().default(true),
    showLabel: z.boolean().default(true),
    frame: z.boolean().default(false),
    avatar: z.string().max(5_000_000).nullable().optional(),
    multiQr: z.boolean().default(false),
    multiQrTitle: z.string().default(''),
    entries: z
      .array(
        z.object({
          brand: z.enum(BRAND_IDS as [string, ...string[]]),
          data: z.string().min(2).max(10000),
          label: z.string().default(''),
        })
      )
      .max(6)
      .default([]),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first ? `${first.path.join('.')}: ${first.message}` : 'Некорректный запрос' },
      { status: 400 }
    );
  }
  const p = parsed.data;

  // Validate the QR data for single-QR mode. In multi-QR mode each entry
  // is validated separately below.
  if (!p.multiQr) {
    const capacityError = validateQRData(p.data, p.ec as ErrorCorrectionLevel);
    if (capacityError) {
      return NextResponse.json({ error: capacityError }, { status: 400 });
    }
  } else {
    // multiQr mode requires at least one entry with valid data
    if (p.entries.length === 0) {
      return NextResponse.json(
        { error: 'Для multiQr=true требуется хотя бы одна запись в массиве "entries"' },
        { status: 400 }
      );
    }
    // Validate each entry
    for (const [i, entry] of p.entries.entries()) {
      const e = validateQRData(entry.data, p.ec as ErrorCorrectionLevel);
      if (e) {
        return NextResponse.json(
          { error: `Запись ${i + 1}: ${e}` },
          { status: 400 }
        );
      }
    }
  }

  // Validate avatar data URL
  const avatar =
    p.avatar && /^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,/.test(p.avatar)
      ? p.avatar
      : null;

  try {
    const svg = await generatePromoSvg({
      data: p.data,
      size: p.size,
      promo: {
        enabled: true,
        brand: p.brand as PromoBrandId,
        customLabel: p.label,
        customSubtitle: p.subtitle,
        customColor: p.accent ?? null,
        showScanMe: p.scanMe,
        showArrow: p.arrow,
        showLabel: p.showLabel,
        showFrame: p.frame,
        fontStyle: p.font as BrandFontStyle,
        centerAvatar: avatar,
        backgroundColor: p.bg,
        multiQr: p.multiQr,
        multiQrEntries: p.entries.map((e, i) => ({
          id: `entry-${i}`,
          brand: e.brand as PromoBrandId,
          data: e.data,
          label: e.label,
        })),
        multiQrTitle: p.multiQrTitle,
      },
      dotShape: p.dotShape as DotShape,
      eyeFrame: p.eyeFrame as EyeFrameShape,
      eyeBall: p.eyeBall as EyeBallShape,
      errorCorrection: p.ec as ErrorCorrectionLevel,
      marginPct: p.margin,
      logo: null,
      logoSize: 22,
      logoShape: 'rounded',
    });

    const isMulti = p.multiQr && p.entries.length > 0;
    const outH = isMulti ? Math.round(p.size * 1.25) : p.size;
    const body =
      p.format === 'png'
        ? new Uint8Array(await svgToPng(svg, p.size, outH))
        : p.format === 'jpg'
          ? new Uint8Array(await svgToJpg(svg, p.size, outH))
          : new TextEncoder().encode(svg);

    return new NextResponse(body, {
      headers: {
        'Content-Type': contentType(p.format),
        'Cache-Control': 'no-store',
        'Content-Disposition': `inline; filename="promo-${p.brand}.${p.format}"`,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Не удалось сгенерировать промо-постер', detail: String(err) },
      { status: 422 }
    );
  }
}
