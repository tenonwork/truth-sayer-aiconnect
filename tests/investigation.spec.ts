// Simulated account transport only: no live provider, wallet approval or inference.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const sample = readFileSync(new URL('../src/sample.json', import.meta.url), 'utf8');

async function openDemo(page: import('@playwright/test').Page, connected = true) {
  await page.route('**/src/main.ts', async route => {
    const response = await route.fetch();
    const source = await response.text();
    await route.fulfill({ response, body: source.replace(
      /from\s*["'][^"']*@tensorpass[^"']*["']/g, 'from "/tests/sdk-mock.ts"') });
  });
  await page.addInitScript(value => { (window as any).__connected = value; }, connected);
  await page.goto('/');
}
async function authorize(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Load public sample', exact: true }).click();
  await page.locator('#consent').check();
  await page.getByRole('button', { name: 'Authorize evidence', exact: true }).click();
}

test('sample is primary; review and explicit authorization gate every selection', async ({ page }) => {
  await openDemo(page);
  await expect(page.locator('#send')).toBeDisabled();
  await expect(page.locator('#import-panel')).not.toHaveAttribute('open', '');
  await page.locator('#load').click();
  await expect(page.locator('#status')).toContainText('Load the public sample');
  await page.locator('#sample').click();
  await expect(page.locator('#original')).toContainText('PUBLIC-SYNTHETIC-URANUS');
  await expect(page.locator('#selection')).toContainText('not a verified real-world fact-check');
  await expect(page.locator('#bundle')).toHaveValue('');
  await expect(page.locator('#consent')).not.toBeChecked();
  await page.locator('#load').click();
  await expect(page.locator('#status')).toContainText('Check the authorization box');
  await expect(page.locator('#send')).toBeDisabled();
  expect(await page.evaluate(() => (window as any).__calls || 0)).toBe(0);
  await page.locator('#consent').check();
  await page.locator('#load').click();
  await expect(page.locator('#send')).toBeEnabled();
  expect(await page.evaluate(() => (window as any).__calls || 0)).toBe(0);
  await page.locator('#sample').click();
  await expect(page.locator('#send')).toBeDisabled();
  await expect(page.locator('#consent')).not.toBeChecked();
});

test('structured Android bundle imports; unsupported inputs fail; clearing removes selection', async ({ page }) => {
  await openDemo(page);
  await page.locator('#import-title').click();
  for (const raw of ['ordinary transcript', '{"transcript":"unsupported"}']) {
    await page.locator('#bundle').fill(raw);
    await page.locator('#import').click();
    await expect(page.locator('#original')).toHaveText('');
    await expect(page.locator('#send')).toBeDisabled();
  }
  const exported = JSON.parse(sample);
  exported.finding_id = 'PUBLIC-ANDROID-CONTRACT-FIXTURE';
  await page.locator('#bundle').fill(JSON.stringify(exported));
  await page.locator('#import').click();
  await expect(page.locator('#selection')).toContainText('Imported Truth Sayer evidence');
  await expect(page.locator('#original')).toContainText('PUBLIC-ANDROID-CONTRACT-FIXTURE');
  await expect(page.locator('#bundle')).toHaveValue('');
  await expect(page.locator('#send')).toBeDisabled();
  await page.locator('#consent').check();
  await page.locator('#load').click();
  await expect(page.locator('#send')).toBeEnabled();
  await page.locator('#question').fill('Question');
  await page.locator('#clear').click();
  for (const id of ['original', 'conversation', 'tools']) await expect(page.locator('#' + id)).toHaveText('');
  await expect(page.locator('#question')).toHaveValue('');
  await expect(page.locator('#consent')).not.toBeChecked();
  await expect(page.locator('#send')).toBeDisabled();
});

test('missing account keeps questions disabled after authorization', async ({ page }) => {
  await openDemo(page, false);
  await authorize(page);
  await expect(page.locator('#status')).toContainText('No wallet connected');
  await expect(page.locator('#send')).toBeDisabled();
  expect(await page.evaluate(() => (window as any).__calls || 0)).toBe(0);
});

test('all three tools complete; withdrawal and sign out revoke authorization', async ({ page }) => {
  await openDemo(page);
  await authorize(page);
  await page.locator('#question').fill('Separate the propositions.');
  await page.locator('#send').click();
  await expect(page.locator('#tools li')).toHaveCount(3);
  for (const name of ['list_claims', 'get_claim_evidence', 'get_assessment'])
    await expect(page.locator('#tools')).toContainText(name + ' · completed');
  await expect(page.locator('#conversation')).toContainText('Synthetic interpretation');
  await page.locator('#consent').uncheck();
  await expect(page.locator('#send')).toBeDisabled();
  await expect(page.locator('#conversation')).toHaveText('');
  await page.locator('#consent').check();
  await page.locator('#load').click();
  await page.locator('#disconnect').click();
  await expect(page.locator('#original')).toHaveText('');
  await expect(page.locator('#consent')).not.toBeChecked();
});

test('stop and clear abort in-flight work and prevent late output', async ({ page }) => {
  await openDemo(page);
  await authorize(page);
  await page.locator('#question').fill('wait');
  await page.locator('#send').click();
  await expect(page.locator('#stop')).toBeEnabled();
  await page.locator('#stop').click();
  await expect(page.locator('#status')).toContainText('Stopped or timed out');
  await expect(page.locator('#send')).toBeEnabled();
  await page.locator('#question').fill('wait');
  await page.locator('#send').click();
  await page.locator('#clear').click();
  await expect(page.locator('#conversation')).toHaveText('');
  await expect(page.locator('#stop')).toBeDisabled();
  await expect(page.locator('#send')).toBeDisabled();
});

test('layout fits viewport and explicit favicon resolves', async ({ page }) => {
  await openDemo(page);
  await page.locator('#import-title').click();
  await page.locator('#sample').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const icon = await page.locator('link[rel="icon"]').getAttribute('href');
  const response = await page.request.get(icon!);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/svg+xml');
});
