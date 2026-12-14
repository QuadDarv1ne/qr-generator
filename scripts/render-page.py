"""Render the QR generator page (with promo mode toggled on) to a PNG.

Usage:
    python render-page.py <url> <out.png> [--promo-brand <brandId>] [--enable-promo <0|1>]
"""
import argparse
import sys
from playwright.sync_api import sync_playwright


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("url", help="Page URL")
    parser.add_argument("out", help="Output PNG path")
    parser.add_argument("--promo-brand", default=None, help="Brand id to select (e.g. 'youtube')")
    parser.add_argument("--enable-promo", default="1", help="Toggle promo on (1) or off (0)")
    parser.add_argument("--wait", type=int, default=2500, help="Wait ms after toggle")
    args = parser.parse_args()

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        ctx = browser.new_context(viewport={"width": 1280, "height": 1800}, device_scale_factor=1)
        page = ctx.new_page()
        logs = []

        def on_console(msg):
            logs.append(f"[{msg.type}] {msg.text}")

        page.on("console", on_console)
        page.on("pageerror", lambda err: logs.append(f"[pageerror] {err}"))

        page.goto(args.url, wait_until="networkidle", timeout=60000)
        page.wait_for_timeout(2000)

        if args.enable_promo == "1":
            # Expand the Promo QR accordion
            try:
                page.get_by_text("Промо QR", exact=False).first.click(timeout=3000)
                page.wait_for_timeout(500)
            except Exception as e:
                logs.append(f"[expand] {e}")

            # Click the first switch in the promo panel (the "Промо-режим" toggle)
            try:
                page.locator("button[role='switch']").first.click(timeout=3000)
                page.wait_for_timeout(args.wait)
            except Exception as e:
                logs.append(f"[toggle] {e}")

            if args.promo_brand:
                try:
                    # Click the brand button whose title matches
                    page.locator(f"button[title]").filter(
                        has_text=args.promo_brand
                    ).first.click(timeout=3000)
                    page.wait_for_timeout(800)
                except Exception as e:
                    logs.append(f"[brand] {e}")

        page.screenshot(path=args.out, full_page=False)
        print("logs:")
        for line in logs[:25]:
            print(line)
        print("screenshot saved:", args.out)
        browser.close()


if __name__ == "__main__":
    main()
