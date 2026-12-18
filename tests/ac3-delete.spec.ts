import { test, expect } from '@playwright/test';
import { runAssessment, seedMockKey } from './helpers';

test('AC3: "Delete my data" clears the report and consent; reloading /report shows the empty state', async ({ page }) => {
  await seedMockKey(page);
  await runAssessment(page);
  await page.getByLabel('Email address').fill('patient@example.com');
  await page.getByRole('checkbox', { name: 'Email me my report' }).click();
  await page.getByRole('button', { name: 'Save my choices' }).click();
  await expect(page.getByTestId('consent-confirmation')).toBeVisible();

  await page.getByRole('button', { name: 'Delete my data' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('report and email/consent record');
  await dialog.getByRole('button', { name: 'Yes, delete everything' }).click();

  await expect(page.getByText('Your report and consent record have been deleted.')).toBeVisible();
  await expect(page.getByTestId('summary')).toHaveCount(0);

  await page.goto('/report');
  await expect(page.getByRole('heading', { name: 'No report yet' })).toBeVisible();
  await expect(page.getByTestId('summary')).toHaveCount(0);
  await expect(page.getByTestId('consent-confirmation')).toHaveCount(0);
  await expect(page.getByText('patient@example.com')).toHaveCount(0);

  const cookies = await page.context().cookies();
  expect(cookies.filter((c) => c.name.startsWith('tw-') && c.value)).toHaveLength(0);
});
