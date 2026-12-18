import { test, expect } from '@playwright/test';
import { photo, seedMockKey } from './helpers';

test('AC4: pasting the copied iframe snippet into any HTML page renders the working tool', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await seedMockKey(page);
  await page.goto('/embed?snippet=1');
  const snippetBox = page.getByTestId('iframe-snippet');
  await expect(snippetBox).toContainText('<iframe');
  await page.getByRole('button', { name: 'Copy snippet' }).click();
  await expect(page.getByText('Copied!')).toBeVisible();
  const snippet = (await snippetBox.textContent())!.trim();
  expect(snippet).toMatch(/src="http:\/\/localhost:\d+\/embed"/);

  // a plain third-party HTML page, like a WordPress "Custom HTML" block
  await page.setContent(`<!doctype html><html><body><h1>Smile Holistic Dental</h1>${snippet}</body></html>`);
  const frame = page.frameLocator('iframe');
  await expect(frame.getByText(/not a (medical )?diagnosis/i).first()).toBeVisible();
  await expect(frame.getByTestId('site-header')).toHaveCount(0);

  await frame.getByRole('checkbox', { name: /not a medical diagnosis/i }).click();
  await frame.getByRole('button', { name: 'I understand, start' }).click();
  await expect(frame.getByRole('heading', { name: 'Capture tips' })).toBeVisible();
  await frame.getByTestId('upload-input').setInputFiles(photo());
  await frame.getByRole('button', { name: 'Analyze' }).click();
  await expect(frame.getByRole('heading', { name: 'Your tongue wellness report' })).toBeVisible({ timeout: 15_000 });
  await frame.getByRole('tab', { name: 'Ayurveda' }).click();
  await expect(frame.getByRole('tabpanel')).toContainText('Pitta');
});

test('AC4 edge: /embed renders without site header or footer', async ({ page }) => {
  await page.goto('/embed');
  await expect(page.getByRole('button', { name: 'I understand, start' })).toBeVisible();
  await expect(page.getByTestId('site-header')).toHaveCount(0);
  await expect(page.getByTestId('site-footer')).toHaveCount(0);
  await page.goto('/');
  await expect(page.getByTestId('site-header')).toBeVisible();
});
