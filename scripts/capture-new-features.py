"""Capture a screenshot showing the new templates panel and color themes."""
import sys
from playwright.sync_api import sync_playwright


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/new-features.png'
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-sandbox'])
        ctx = browser.new_context(viewport={'width': 1280, 'height': 1800}, device_scale_factor=1)
        page = ctx.new_page()
        page.goto('http://localhost:3000/', wait_until='networkidle', timeout=60000)
        page.wait_for_timeout(2000)
        # Expand the Templates accordion
        page.get_by_text('Шаблоны', exact=False).first.click(timeout=3000)
        page.wait_for_timeout(800)
        # Click the "Визитка" template
        try:
            page.get_by_text('Визитка', exact=False).first.click(timeout=3000)
            page.wait_for_timeout(1500)
        except Exception as e:
            print(f'template click: {e}')
        # Expand the Colors accordion
        try:
            page.get_by_text('Цвета', exact=False).first.click(timeout=3000)
            page.wait_for_timeout(500)
        except Exception:
            pass
        page.screenshot(path=out, full_page=False)
        print(f'saved {out}')
        browser.close()


if __name__ == '__main__':
    main()
