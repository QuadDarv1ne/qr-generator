"""Verify that the QR Generator page renders correctly, both in normal mode
and in promo mode (for each brand). Dumps pixel statistics and saves a
screenshot per brand.
"""
import os
import sys
from playwright.sync_api import sync_playwright

URL = os.environ.get("QR_URL", "http://localhost:3000/")
OUT_DIR = "/tmp/promo-render"
os.makedirs(OUT_DIR, exist_ok=True)

BRANDS = ["youtube", "telegram", "tbank", "maestro7it", "custom"]


def non_white_ratio(handle):
    """Return ratio of non-white pixels in the canvas."""
    info = handle.evaluate(
        """(canvas) => {
            const ctx = canvas.getContext('2d');
            if (!ctx) return { ratio: 0, w: 0, h: 0 };
            const { width, height } = canvas;
            if (!width || !height) return { ratio: 0, w: width, h: height };
            const data = ctx.getImageData(0, 0, width, height).data;
            let nonWhite = 0;
            let nonBlack = 0;
            const total = width * height;
            // Sample every 4th pixel for speed
            for (let i = 0; i < data.length; i += 16) {
                const r = data[i], g = data[i+1], b = data[i+2];
                if (!(r > 245 && g > 245 && b > 245)) nonWhite++;
                if (!(r < 10 && g < 10 && b < 10)) nonBlack++;
            }
            return {
                ratio: nonWhite / (total / 4),
                nonBlackRatio: nonBlack / (total / 4),
                w: width,
                h: height,
            };
        }"""
    )
    return info


def click_text(page, text):
    try:
        page.get_by_text(text, exact=False).first.click(timeout=2000)
        return True
    except Exception:
        return False


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": 1280, "height": 1800}, device_scale_factor=1)
        page = ctx.new_page()

        errors = []

        def on_pageerror(err):
            errors.append(str(err))

        page.on("pageerror", on_pageerror)

        print(f"Loading {URL} ...")
        page.goto(URL, wait_until="networkidle", timeout=60000)
        page.wait_for_timeout(1500)

        # Take baseline screenshot
        page.screenshot(path=f"{OUT_DIR}/00-default.png", full_page=False)

        # Check default canvas (no promo)
        canvases = page.locator("canvas").all()
        if not canvases:
            print("FAIL: no canvas found on page")
            browser.close()
            sys.exit(1)
        print(f"Found {len(canvases)} canvas(es) on page")
        info = non_white_ratio(canvases[0])
        print(f"Default canvas: {info}")
        if info["w"] == 0 or info["ratio"] < 0.05:
            print("FAIL: default canvas is blank or has too few dark pixels")
            browser.close()
            sys.exit(2)

        # Expand Promo QR accordion
        if click_text(page, "Промо QR"):
            page.wait_for_timeout(400)
        else:
            print("WARN: could not click Промо QR trigger")

        # Click the first switch in the panel (Promo toggle)
        try:
            page.locator("button[role='switch']").first.click(timeout=2000)
            page.wait_for_timeout(2500)
        except Exception as e:
            print(f"FAIL: could not toggle promo: {e}")
            browser.close()
            sys.exit(3)

        # Check the promo poster rendered
        info = non_white_ratio(canvases[0])
        print(f"Promo canvas (default brand): {info}")
        page.screenshot(path=f"{OUT_DIR}/01-promo-default.png", full_page=False)

        # Try each brand preset
        for i, brand in enumerate(BRANDS, start=2):
            try:
                # Find the brand button by title attribute (we set title={b.hint})
                # Hint strings are unique per brand.
                hint_map = {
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
                hint = hint_map[brand]
                btn = page.locator(f"button[title='{hint}']").first
                btn.click(timeout=2000)
                page.wait_for_timeout(1500)
                info = non_white_ratio(canvases[0])
                print(f"  brand={brand:12s} canvas={info}")
                # Save a focused screenshot of just the canvas area
                canvases[0].screenshot(path=f"{OUT_DIR}/{i:02d}-{brand}.png")
            except Exception as e:
                print(f"  brand={brand:12s} ERROR: {e}")

        # Print errors
        print("\nPage errors captured:")
        for e in errors[:10]:
            print(" -", e)

        browser.close()
        print("\nDone. Screenshots in", OUT_DIR)


if __name__ == "__main__":
    main()
