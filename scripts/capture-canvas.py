"""Take a focused screenshot of just the preview canvas element."""
import argparse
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


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("brand", help="Brand id")
    parser.add_argument("--frame", action="store_true")
    parser.add_argument("--out", default=None)
    args = parser.parse_args()

    out = args.out or f"/tmp/promo-render/canvas-{args.brand}{'-frame' if args.frame else ''}.png"

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": 1280, "height": 1800}, device_scale_factor=1)
        page = ctx.new_page()
        page.goto("http://localhost:3000/", wait_until="networkidle", timeout=60000)
        page.wait_for_timeout(1500)

        # Expand promo + toggle on
        page.get_by_text("Промо QR", exact=False).first.click(timeout=3000)
        page.wait_for_timeout(500)
        page.locator("button[role='switch']").first.click(timeout=3000)
        page.wait_for_timeout(1500)

        # Select brand
        hint = HINTS.get(args.brand)
        if hint:
            page.locator(f"button[title='{hint}']").first.click(timeout=3000)
            page.wait_for_timeout(1500)

        if args.frame:
            # Click the switch inside the "Цветная рамка" ToggleRow.
            # Switch indices in the promo panel:
            #   0 = promo on/off, 1 = SCAN ME, 2 = arrow, 3 = brand label,
            #   4 = card frame, 5 = multi-QR
            switches = page.locator("button[role='switch']").all()
            if len(switches) >= 5:
                switches[4].click(timeout=2000)
                page.wait_for_timeout(1500)

        # Take a screenshot of the canvas via its bounding box (more reliable
        # than element.screenshot when the canvas lives inside a sticky container).
        # The page has two canvases (mobile + desktop); pick the visible one.
        rect = page.evaluate(
            """() => {
              const canvases = Array.from(document.querySelectorAll('canvas'));
              const visible = canvases.find(c => {
                const r = c.getBoundingClientRect();
                return r.width > 0 && r.height > 0;
              });
              if (!visible) return null;
              const r = visible.getBoundingClientRect();
              return { x: r.x, y: r.y, width: r.width, height: r.height };
            }"""
        )
        if not rect:
            print("Could not find a visible canvas on page")
            browser.close()
            return
        # Scroll the canvas into view
        page.evaluate(f"window.scrollTo(0, Math.max(0, {rect['y']} - 100))")
        page.wait_for_timeout(800)
        # Re-read the rect after scroll
        rect = page.evaluate(
            """() => {
              const canvases = Array.from(document.querySelectorAll('canvas'));
              const visible = canvases.find(c => {
                const r = c.getBoundingClientRect();
                return r.width > 0 && r.height > 0;
              });
              if (!visible) return null;
              const r = visible.getBoundingClientRect();
              return { x: r.x, y: r.y, width: r.width, height: r.height };
            }"""
        )
        if not rect:
            print("Canvas disappeared after scroll")
            browser.close()
            return
        page.screenshot(path=out, clip={
            "x": max(0, rect["x"] - 8),
            "y": max(0, rect["y"] - 8),
            "width": rect["width"] + 16,
            "height": rect["height"] + 16,
        })
        print(f"Saved {out} (canvas clip {rect['width']:.0f}x{rect['height']:.0f})")
        browser.close()


if __name__ == "__main__":
    main()
