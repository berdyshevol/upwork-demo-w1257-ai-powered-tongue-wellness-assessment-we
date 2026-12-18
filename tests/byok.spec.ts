import { test, expect } from '@playwright/test';
import { runAssessment } from './helpers';

const HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';

test('BYOK gate: with no key and no shared fallback, analysis still completes with a labelled sample report and the hint', async ({ page }) => {
  await page.goto('/assess');
  await expect(page.getByText(HINT)).toBeVisible();
  await runAssessment(page);
  await expect(page.getByText('Sample report')).toBeVisible();
  await expect(page.getByText(HINT)).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Ayurveda' })).toBeVisible();
});

test('BYOK settings: provider, key and model are saved to localStorage.byok and can be cleared', async ({ page }) => {
  await page.goto('/settings');
  await page.getByLabel('Provider').selectOption('openai');
  await expect(page.getByLabel('OpenAI API key')).toBeVisible();
  await expect(page.getByLabel('Model')).toHaveValue('gpt-4o-mini');
  await page.getByLabel('Provider').selectOption('google');
  await expect(page.getByLabel('Model')).toHaveValue('gemini-2.0-flash');
  await page.getByLabel('Provider').selectOption('anthropic');
  await expect(page.getByLabel('Model')).toHaveValue('claude-haiku-4-5');
  await page.getByLabel('Anthropic API key').fill('sk-ant-test');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved in this browser only.')).toBeVisible();
  const saved = await page.evaluate(() => localStorage.getItem('byok'));
  expect(JSON.parse(saved!)).toEqual({ provider: 'anthropic', apiKey: 'sk-ant-test', model: 'claude-haiku-4-5' });

  await page.getByRole('button', { name: 'Clear' }).click();
  expect(await page.evaluate(() => localStorage.getItem('byok'))).toBeNull();
  await expect(page.getByLabel('Anthropic API key')).toHaveValue('');
});

test('Upload edge: a file over 5 MB is rejected, and Retake returns to capture', async ({ page }) => {
  await page.goto('/assess');
  await page.getByTestId('upload-input').setInputFiles({
    name: 'huge.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(5 * 1024 * 1024 + 10, 1),
  });
  await expect(page.getByRole('alert').filter({ hasText: 'over 5 MB' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Analyze' })).toHaveCount(0);

  await page.getByTestId('upload-input').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') });
  await expect(page.getByRole('alert').filter({ hasText: 'JPEG, PNG' })).toBeVisible();

  const { photo } = await import('./helpers');
  await page.getByTestId('upload-input').setInputFiles(photo());
  await expect(page.getByRole('img', { name: 'Your tongue photo preview' })).toBeVisible();
  await page.getByRole('button', { name: 'Retake' }).click();
  await expect(page.getByRole('img', { name: 'Your tongue photo preview' })).toHaveCount(0);
  await expect(page.getByText('Take photo', { exact: true })).toBeVisible();
});
