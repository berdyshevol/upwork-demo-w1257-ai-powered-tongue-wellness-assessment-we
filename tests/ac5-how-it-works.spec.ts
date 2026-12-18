import { test, expect } from '@playwright/test';

test('AC5: /how-it-works states photos are not stored and shows the data flow in plain language', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('site-header').getByRole('link', { name: 'How it works' }).click();
  await page.waitForURL('**/how-it-works');
  await expect(page.getByRole('heading', { name: /how your photo is handled/i })).toBeVisible();
  await expect(page.getByText('Your photo is never stored', { exact: false }).first()).toBeVisible();

  const flow = page.getByTestId('data-flow');
  await expect(flow.getByRole('listitem')).toHaveCount(4);
  await expect(flow).toContainText('Your phone');
  await expect(flow).toContainText('AI model');

  const table = page.getByRole('table');
  await expect(table).toContainText('Tongue photo');
  await expect(table).toContainText('Not retained');
  await expect(table).toContainText('Report');
  await expect(table).toContainText('Email & consent');

  await expect(page.getByRole('heading', { name: /HIPAA/ })).toBeVisible();
  await expect(page.getByText(/Business Associate Agreement/).first()).toBeVisible();
});
