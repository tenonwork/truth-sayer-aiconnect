// Extension-free, real-SDK smoke inspection. Never connects accounts or asks AI questions.
import { chromium, devices } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const [url, output] = process.argv.slice(2);
if (!url || !output) throw new Error('Usage: node scripts/check-page.mjs URL OUTPUT_DIRECTORY');
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const report = { url, isolated: true, extensions: 'disabled by default Chromium launch', views: [] };
for (const [name, options] of [['desktop', { viewport: { width: 1440, height: 1000 } }],
  ['android', devices['Pixel 7']]]) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const entry = { name, console: [], pageErrors: [], failedRequests: [], badResponses: [] };
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) entry.console.push({ type: m.type(), text: m.text(), location: m.location() }); });
  page.on('pageerror', e => entry.pageErrors.push(e.message));
  page.on('requestfailed', r => entry.failedRequests.push({ url: r.url(), error: r.failure()?.errorText }));
  page.on('response', r => { if (r.status() >= 400) entry.badResponses.push({ url: r.url(), status: r.status() }); });
  await page.goto(url, { waitUntil: 'networkidle' });
  entry.title = await page.title();
  entry.initialStatus = await page.locator('#status').textContent();
  const icon = await page.locator('link[rel="icon"]').count()
    ? await page.locator('link[rel="icon"]').getAttribute('href') : null;
  const iconUrl = icon ? new URL(icon, page.url()).href : new URL('/favicon.ico', page.url()).href;
  const response = await page.request.get(iconUrl);
  entry.favicon = { explicit: !!icon, url: iconUrl, status: response.status(), contentType: response.headers()['content-type'] };
  await page.screenshot({ path: output + '/' + name + '-initial.png', fullPage: true });
  await page.locator('#sample').click();
  entry.sample = { selection: await page.locator('#selection').textContent(), consent: await page.locator('#consent').isChecked(), sendDisabled: await page.locator('#send').isDisabled() };
  if (await page.locator('#import-panel').count()) await page.locator('#import-title').click();
  entry.layout = await page.evaluate(() => ({ viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
  await page.screenshot({ path: output + '/' + name + '-sample.png', fullPage: true });
  report.views.push(entry);
  await context.close();
}
await browser.close();
await writeFile(output + '/report.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
