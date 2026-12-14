"""Capture a screenshot of a specific brand OR the multi-QR mode."""
import argparse
import sys
from playwright.sync_api import sync_playwright

HINTS = {
    "youtube": "Видео-канал",
    "rutube": "Видео-платформа",
    "vkvideo": "VK Видео",
    "vk": "ВКонтакте",
    "github": "Профиль / репозиторий",
    "orcid": "Научный профиль",
    "telegram": "Telegram-канал",
    "whatsapp": "Чат WhatsApp",
    "max": "MAX мессенджер",
    "tbank": "Перевод по СБП",
    "stepik": "Курсы Stepik",
    "plvideo": "PLVideo канал",
    "taplink": "Мультиссылка",
    "discord": "Discord-сервер",
    "twitch": "Twitch-канал",
    "x": "X (Twitter)",
    "instagram": "Instagram-аккаунт",
    "linkedin": "LinkedIn-профиль",
    "facebook": "Facebook-страница",
    "tiktok": "TikTok-аккаунт",
    "chess": "Шахматный профиль",
    "maestro7it": "Школа программирования",
    "custom": "Свой бренд",
}


def click_text(page, text):
    try:
        page.get_by_text(text, exact=False).first.click(timeout=2000)
        return True
    except Exception:
        return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", help="'brand:<id>' or 'multi'")
    parser.add_argument("--url", default="http://localhost:3000/")
    parser.add_argument("--out", default=None)
    parser.add_argument("--frame", action="store_true", help="Enable card frame")
    args = parser.parse_args()

    if args.mode == "multi":
        out = args.out or "/tmp/promo-render/multi-qr.png"
    elif args.mode.startswith("brand:"):
        brand = args.mode.split(":", 1)[1]
        if brand not in HINTS:
            print(f"Unknown brand: {brand}")
            sys.exit(1)
        out = args.out or f"/tmp/promo-render/brand-{brand}.png"
    else:
        print(f"Unknown mode: {args.mode}")
        sys.exit(1)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": 1280, "height": 1800}, device_scale_factor=1)
        page = ctx.new_page()
        page.goto(args.url, wait_until="networkidle", timeout=60000)
        page.wait_for_timeout(1500)

        # Expand promo accordion
        click_text(page, "Промо QR")
        page.wait_for_timeout(500)
        # Toggle promo on (first switch in panel)
        page.locator("button[role='switch']").first.click(timeout=3000)
        page.wait_for_timeout(1500)

        if args.frame:
            # Click the "Цветная рамка вокруг QR-карты" toggle
            try:
                page.get_by_text("Цветная рамка вокруг QR-карты", exact=False).first.click(timeout=2000)
                page.wait_for_timeout(800)
            except Exception:
                pass

        if args.mode == "multi":
            # Scroll to the multi-QR section and enable it
            try:
                page.get_by_text("Мульти-QR режим", exact=False).first.click(timeout=2000)
                page.wait_for_timeout(500)
            except Exception as e:
                print(f"Failed to enable multi-QR: {e}")
            # Add 3 entries with different brands
            entries = [("youtube", "https://youtube.com/@test"), ("telegram", "https://t.me/test"), ("github", "https://github.com/test")]
            for i, (brand, data) in enumerate(entries):
                # Click "Добавить" button
                try:
                    page.get_by_text("Добавить", exact=False).first.click(timeout=2000)
                    page.wait_for_timeout(300)
                except Exception as e:
                    print(f"add entry {i}: {e}")
                # Now in the newly added entry row, set brand + data
                # Brand select is the second select in the panel; data is the input.
                # Easier: pick the last entry row
                rows = page.locator(".rounded-lg.border.border-border.bg-card").all()
                if rows:
                    last = rows[-1]
                    try:
                        last.locator("select, button[role='combobox']").first.click(timeout=1500)
                        page.wait_for_timeout(200)
                        # Click the brand option in the dropdown
                        page.get_by_text(brand.capitalize() if brand != "vk" else "VK", exact=False).first.click(timeout=1500)
                        page.wait_for_timeout(200)
                    except Exception as e:
                        print(f"set brand on entry {i}: {e}")
                    try:
                        last.locator("input").nth(0).fill(data, timeout=1500)
                        page.wait_for_timeout(200)
                    except Exception as e:
                        print(f"set data on entry {i}: {e}")
            page.wait_for_timeout(2000)
        else:
            brand = args.mode.split(":", 1)[1]
            hint = HINTS[brand]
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
