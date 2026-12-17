/**
 * Integration tests for the /api/promo REST endpoint.
 *
 * These tests start a real fetch against the running dev server (port 3000).
 * If the server isn't running, the tests are skipped (Bun's `t.skipIf`).
 */
import { describe, test, expect } from 'bun:test';

const BASE = process.env.QR_API_URL || 'http://localhost:3000';

async function isServerUp(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/api/promo?data=test&format=svg`, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}

const SERVER_UP = await isServerUp();

describe.skipIf(!SERVER_UP)('GET /api/promo', () => {
  test('returns a PNG image for brand=youtube', async () => {
    const res = await fetch(
      `${BASE}/api/promo?data=https://example.com&brand=youtube&format=png&size=512`
    );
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
    const res = await fetch(
      `${BASE}/api/promo?data=https://example.com&brand=telegram&format=svg&size=600`
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    const text = await res.text();
    expect(text.startsWith('<svg')).toBe(true);
    expect(text).toContain('linearGradient');
  });

  test('returns 400 when data is missing', async () => {
    const res = await fetch(`${BASE}/api/promo?format=png`);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });

  test('respects custom accent color', async () => {
    const res = await fetch(
      `${BASE}/api/promo?data=test&brand=youtube&format=svg&accent=%2300FF00`
    );
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('#00FF00');
    expect(text).not.toContain('stroke="#FF0000"');
  });

  test('respects custom label', async () => {
    const res = await fetch(
      `${BASE}/api/promo?data=test&brand=youtube&format=svg&label=@MyChannel`
    );
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('@MyChannel');
  });

  test('omits SCAN ME for telegram brand (has pictogram)', async () => {
    const res = await fetch(
      `${BASE}/api/promo?data=test&brand=telegram&format=svg`
    );
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).not.toContain('SCAN ME');
  });

  test('omits arrow when arrow=0', async () => {
    const res = await fetch(
      `${BASE}/api/promo?data=test&brand=youtube&format=svg&arrow=0`
    );
    expect(res.status).toBe(200);
    const text = await res.text();
    // No thick stroked path (the arrow body uses stroke-width = 4% of size)
    expect(text).not.toMatch(/stroke-width="24"/); // 4% of 600
  });
});

describe.skipIf(!SERVER_UP)('POST /api/promo', () => {
  test('generates a multi-QR poster', async () => {
    const res = await fetch(`${BASE}/api/promo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: 'https://example.com',
        multiQr: true,
        multiQrTitle: 'ПОДПИСАТЬСЯ',
        entries: [
          { brand: 'youtube', data: 'https://youtube.com/@test', label: 'YouTube' },
          { brand: 'telegram', data: 'https://t.me/test', label: 'Telegram' },
        ],
        format: 'png',
        size: 600,
      }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
    const buf = await res.arrayBuffer();
    expect(buf.byteLength).toBeGreaterThan(5000);
  });

  test('generates a single-brand poster via POST', async () => {
    const res = await fetch(`${BASE}/api/promo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: 'https://example.com',
        brand: 'discord',
        format: 'svg',
        size: 800,
      }),
    });
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text.startsWith('<svg')).toBe(true);
    expect(text).toContain('#5865F2');
    expect(text).toContain('Discord');
  });

  test('returns 400 for invalid JSON', async () => {
    const res = await fetch(`${BASE}/api/promo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    });
    expect(res.status).toBe(400);
  });

  test('returns 400 when multi-QR entry data is too short', async () => {
    const res = await fetch(`${BASE}/api/promo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: 'https://example.com',
        multiQr: true,
        entries: [
          { brand: 'youtube', data: 'x', label: '' },
        ],
        format: 'svg',
      }),
    });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });
});
