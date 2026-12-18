import { test, expect, devices } from '@playwright/test';
import { photo, seedMockKey } from './helpers';

test.use({ viewport: devices['Pixel 7'].viewport, userAgent: devices['Pixel 7'].userAgent, hasTouch: true });

test('AC1: on a phone, a visitor uploads a tongue photo and gets a summary plus three working perspective tabs within ~15s', async ({ page }) => {
  await seedMockKey(page);
  await page.goto('/');
  await expect(page.getByText(/educational.*not a (medical )?diagnosis/i).first()).toBeVisible();

  const start = page.getByRole('button', { name: 'I understand, start' });
  await expect(start).toBeDisabled();
  await page.getByRole('checkbox', { name: /not a medical diagnosis/i }).click();
  await start.click();
  await page.waitForURL('**/assess');

  // capture tips + both capture paths
  await expect(page.getByRole('heading', { name: 'Capture tips' })).toBeVisible();
  await expect(page.getByText(/natural daylight/i)).toBeVisible();
  await expect(page.getByText(/no filters/i)).toBeVisible();
  await expect(page.getByText('Take photo', { exact: true })).toBeVisible();
  await expect(page.getByTestId('camera-input')).toHaveAttribute('capture', 'environment');

  await page.getByTestId('upload-input').setInputFiles(photo());
  await expect(page.getByRole('img', { name: 'Your tongue photo preview' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retake' })).toBeVisible();

  const t0 = Date.now();
  await page.getByRole('button', { name: 'Analyze' }).click();
  await page.waitForURL('**/report', { timeout: 15_000 });
  await expect(page.getByRole('heading', { name: 'Your tongue wellness report' })).toBeVisible();
  expect(Date.now() - t0).toBeLessThan(15_000);

  const summary = page.getByTestId('summary');
  for (const label of ['Color', 'Coating', 'Shape', 'Moisture', 'Notable features']) {
    await expect(summary.getByText(label, { exact: true })).toBeVisible();
  }
  await expect(summary).toContainText('Pale pink');

  await page.getByRole('tab', { name: 'Traditional Chinese Medicine' }).click();
  const panel = page.getByRole('tabpanel');
  await expect(panel).toContainText('Qi');
  await expect(panel.getByRole('heading', { name: 'Observations' })).toBeVisible();
  await expect(panel.getByRole('heading', { name: 'Educational interpretation' })).toBeVisible();
  await expect(panel.getByRole('heading', { name: 'General wellness suggestions' })).toBeVisible();

  await page.getByRole('tab', { name: 'Ayurveda' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('Pitta');
  await expect(page.getByRole('tabpanel')).not.toContainText('Qi');

  await page.getByRole('tab', { name: /Biological Dentistry/ }).click();
  await expect(page.getByRole('tabpanel')).toContainText('oral microbiome');

  // the report survives a reload (it lives in the visitor's own cookie)
  await page.reload();
  await expect(page.getByTestId('summary')).toContainText('Pale pink');
});
