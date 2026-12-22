/**
 * Integration tests for the /api/promo REST endpoint.
 *
 * The route handlers are called directly with a NextRequest — no dev server
 * required, so the tests always run (they used to be skipped when the server
 * was not up).
 */
import { describe, test, expect } from 'bun:test';
import { NextRequest } from 'next/server';
import { GET, POST } from './route';

const get = (query: string) =>
  GET(new NextRequest(`http://localhost:3000/api/promo?${query}`));

const post = (body: unknown | string) => {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  return POST(
    new NextRequest('http://localhost:3000/api/promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    })
  );
};

describe('GET /api/promo', () => {
  test('returns a PNG image for brand=youtube', async () => {
    const res = await get('data=https://example.com&brand=youtube&format=png&size=512');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
    const buf = await res.arrayBuffer();
    // PNG magic bytes: 89 50 4E 47
    const bytes = new Uint8Array(buf);
    expect(bytes[0]).toBe(0x89);
    expect(bytes[1]).toBe(0x50);
    expect(bytes[2]).toBe(0x4e);
    expect(bytes[3]).toBe(0x47);
    expect(buf.byteLength).toBeGreaterThan(5000);
  });

  test('returns an SVG image for format=svg', async () => {
    const res = await get('data=https://example.com&brand=telegram&format=svg&size=600');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    const text = await res.text();
    expect(text.startsWith('<svg')).toBe(true);
    expect(text).toContain('linearGradient');
  });

  test('returns 400 when data is missing', async () => {
    const res = await get('format=png');
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });

  test('respects custom accent color', async () => {
    const res = await get('data=test&brand=youtube&format=svg&accent=%2300FF00');
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('#00FF00');
    expect(text).not.toContain('stroke="#FF0000"');
  });

  test('respects custom label', async () => {
    const res = await get('data=test&brand=youtube&format=svg&label=@MyChannel');
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('@MyChannel');
  });

  test('omits SCAN ME for telegram brand (has pictogram)', async () => {
    const res = await get('data=test&brand=telegram&format=svg');
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).not.toContain('SCAN ME');
  });

  test('omits arrow when arrow=0', async () => {
    const res = await get('data=test&brand=youtube&format=svg&arrow=0');
    expect(res.status).toBe(200);
    const text = await res.text();
    // No thick stroked path (the arrow body uses stroke-width = 4% of size)
    expect(text).not.toMatch(/stroke-width="24"/); // 4% of 600
  });

  test('rejects a malformed accent color', async () => {
    const res = await get('data=test&brand=youtube&format=svg&accent=%22%3E%3Cscript%3E');
    // Malformed colors are ignored and the brand color is used instead
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).not.toContain('<script>');
    expect(text).toContain('#FF0000');
  });

  test('rejects a malformed background color', async () => {
    const res = await get('data=test&brand=youtube&format=svg&bg=red');
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('fill="#000000"');
  });
});

describe('POST /api/promo', () => {
  test('generates a multi-QR poster', async () => {
    const res = await post({
      data: 'https://example.com',
      multiQr: true,
      multiQrTitle: 'ПОДПИСАТЬСЯ',
      entries: [
        { brand: 'youtube', data: 'https://youtube.com/@test', label: 'YouTube' },
        { brand: 'telegram', data: 'https://t.me/test', label: 'Telegram' },
      ],
      format: 'png',
      size: 600,
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
    const buf = await res.arrayBuffer();
    expect(buf.byteLength).toBeGreaterThan(5000);
  });

  test('generates a single-brand poster via POST', async () => {
    const res = await post({
      data: 'https://example.com',
      brand: 'discord',
      format: 'svg',
      size: 800,
    });
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text.startsWith('<svg')).toBe(true);
    expect(text).toContain('#5865F2');
    expect(text).toContain('Discord');
  });

  test('returns 400 for invalid JSON', async () => {
    const res = await post('not json');
    expect(res.status).toBe(400);
  });

  test('returns 400 when data is missing', async () => {
    const res = await post({ brand: 'youtube', format: 'svg' });
    expect(res.status).toBe(400);
  });

  test('returns 400 for an invalid accent color', async () => {
    const res = await post({
      data: 'https://example.com',
      accent: '"><script>alert(1)</script>',
      format: 'svg',
    });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });

  test('returns 400 for an invalid background color', async () => {
    const res = await post({
      data: 'https://example.com',
      bg: 'red',
      format: 'svg',
    });
    expect(res.status).toBe(400);
  });

  test('returns 400 when multi-QR has no entries', async () => {
    const res = await post({
      data: 'https://example.com',
      multiQr: true,
      entries: [],
      format: 'svg',
    });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });

  test('returns 400 when multi-QR entry data is too short', async () => {
    const res = await post({
      data: 'https://example.com',
      multiQr: true,
      entries: [{ brand: 'youtube', data: 'x', label: '' }],
      format: 'svg',
    });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });
});