import { chromium } from 'playwright';

const url = process.argv[2] || 'http://localhost:3000/';
const outPath = process.argv[3] || '/tmp/promo-render/page.png';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 1800 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();

const logs = [];
page.on('console', (msg) => logs.push(`[${msg.type()}] ${msg.text()}`));
page.on('pageerror', (err) => logs.push(`[pageerror] ${err.message}`));

await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
// Give the canvas + fonts some time to settle
await page.waitForTimeout(2500);

// Expand the promo accordion and enable promo mode
try {
  const promoTrigger = await page.locator('[data-state] >> nth=0').count();
  // Find the Promo QR accordion trigger and click it
  await page.getByText('Промо QR', { exact: false }).first().click({ timeout: 3000 });
  await page.waitForTimeout(400);
} catch (e) {
  // ignore
}

// Enable promo mode (toggle the switch)
try {
  // Click the first switch inside the promo panel
  const promoSwitch = page.locator('button[role="switch"]').first();
  await promoSwitch.click({ timeout: 3000 });
  await page.waitForTimeout(2500);
} catch (e) {
  // ignore
}

await page.screenshot({ path: outPath, fullPage: false });
console.log('logs:');
console.log(logs.slice(0, 30).join('\n'));
await browser.close();
console.log('screenshot saved to', outPath);
