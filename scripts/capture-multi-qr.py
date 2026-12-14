"""Capture the multi-QR poster by setting state directly via JS."""
import sys
from playwright.sync_api import sync_playwright


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/promo-render/multi-qr.png'
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-sandbox'])
        ctx = browser.new_context(viewport={'width': 1280, 'height': 1800}, device_scale_factor=2)
        page = ctx.new_page()
        page.goto('http://localhost:3000/', wait_until='networkidle', timeout=60000)
        page.wait_for_timeout(2000)
        # Expand promo + toggle on via direct store mutation (more reliable than UI clicks)
        page.get_by_text('Промо QR', exact=False).first.click(timeout=3000)
        page.wait_for_timeout(800)
        page.locator("button[role='switch']").first.click(timeout=3000)
        page.wait_for_timeout(1500)
        # Set up multi-QR via Zustand store directly
        page.evaluate('''() => {
          // The store is exposed on window via Zustand's vanilla API; we can mutate it
          // by reading from localStorage and writing back. Simpler: use the exposed
          // useQRStore through the React DevTools hook is not available headlessly.
          // Instead, find the store by patching localStorage and reloading state.
          const KEY = 'qr-generator-settings';
          const raw = localStorage.getItem(KEY);
          const parsed = raw ? JSON.parse(raw) : {};
          const state = parsed.state || {};
          const promo = state.promo || {};
          promo.enabled = true;
          promo.multiQr = true;
          promo.multiQrTitle = 'ПОДПИСАТЬСЯ';
          promo.showArrow = false;
          promo.showFrame = false;
          promo.showScanMe = false;
          promo.multiQrEntries = [
            { id: 'e1', brand: 'youtube',  data: 'https://youtube.com/@test',      label: 'YouTube' },
            { id: 'e2', brand: 'telegram', data: 'https://t.me/testchannel',       label: 'Telegram' },
            { id: 'e3', brand: 'github',   data: 'https://github.com/quadd4rv1n7', label: 'GitHub' },
            { id: 'e4', brand: 'tbank',    data: 'https://tbank.ru/sbp/test',      label: 'ТБанк' },
          ];
          state.promo = promo;
          parsed.state = state;
          localStorage.setItem(KEY, JSON.stringify(parsed));
        }''')
        # Reload to apply the state
        page.reload(wait_until='networkidle', timeout=60000)
        page.wait_for_timeout(3000)
        # Expand promo accordion to show the panel state in screenshot
        page.get_by_text('Промо QR', exact=False).first.click(timeout=3000)
        page.wait_for_timeout(2500)
        # Screenshot the canvas (visible one)
        rect = page.evaluate('''() => {
          const canvases = Array.from(document.querySelectorAll('canvas'));
          const visible = canvases.find(c => {
            const r = c.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          });
          if (!visible) return null;
          const r = visible.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        }''')
        if rect:
            page.screenshot(path=out, clip={
                'x': rect['x'],
                'y': rect['y'],
                'width': rect['width'],
                'height': rect['height'],
            })
            print(f'saved {out} ({rect["width"]:.0f}x{rect["height"]:.0f})')
        else:
            print('no visible canvas found')
        browser.close()


if __name__ == '__main__':
    main()
