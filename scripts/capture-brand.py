"""Capture a screenshot of the QR generator with a specific brand promo enabled."""
import argparse
import sys
from playwright.sync_api import sync_playwright

HINTS = {
    "youtube": "Видео-канал",
    "rutube": "Видео-платформа",
    "vkvideo": "VK Видео",
    "github": "Профиль / репозиторий",
    "orcid": "Научный профиль",
    "telegram": "Telegram-канал",
    "max": "MAX мессенджер",
    "tbank": "Перевод по СБП",
    "maestro7it": "Школа программирования",
    "custom": "Свой бренд",
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("brand", help="Brand id")
    parser.add_argument("--url", default="http://localhost:3000/")
    parser.add_argument("--out", default=None)
    args = parser.parse_args()

    if args.brand not in HINTS:
        print(f"Unknown brand: {args.brand}")
        sys.exit(1)

    out = args.out or f"/tmp/promo-render/brand-{args.brand}.png"

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": 1280, "height": 1800}, device_scale_factor=1)
        page = ctx.new_page()

        page.goto(args.url, wait_until="networkidle", timeout=60000)
        page.wait_for_timeout(1500)

        # Expand promo accordion
        try:
            page.get_by_text("Промо QR", exact=False).first.click(timeout=3000)
            page.wait_for_timeout(500)
        except Exception:
            pass

        # Enable promo toggle (first switch in the panel)
        try:
            page.locator("button[role='switch']").first.click(timeout=3000)
            page.wait_for_timeout(2000)
        except Exception as e:
            print(f"Failed to toggle promo: {e}")

        # Click the brand button
        hint = HINTS[args.brand]
        try:
            btn = page.locator(f"button[title='{hint}']").first
            btn.click(timeout=3000)
            page.wait_for_timeout(2000)
        except Exception as e:
            print(f"Failed to click brand button: {e}")

        page.screenshot(path=out, full_page=False)
        print(f"Saved {out}")
        browser.close()


if __name__ == "__main__":
    main()
