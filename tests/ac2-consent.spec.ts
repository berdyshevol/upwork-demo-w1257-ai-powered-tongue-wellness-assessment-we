import { test, expect } from '@playwright/test';
import { runAssessment, seedMockKey } from './helpers';

test('AC2: email form has two separate unchecked consent boxes and the confirmation reflects exactly the choices made', async ({ page }) => {
  await seedMockKey(page);
  await runAssessment(page);

  const sendReport = page.getByRole('checkbox', { name: 'Email me my report' });
  const marketing = page.getByRole('checkbox', { name: 'Send me news and offers from the practice' });
  await expect(sendReport).not.toBeChecked();
  await expect(marketing).not.toBeChecked();

  await page.getByLabel('Email address').fill('patient@example.com');
  await sendReport.click();
  await expect(sendReport).toBeChecked();
  await expect(marketing).not.toBeChecked();
  await page.getByRole('button', { name: 'Save my choices' }).click();

  const conf = page.getByTestId('consent-confirmation');
  await expect(conf).toBeVisible();
  await expect(conf).toContainText('patient@example.com');
  await expect(conf.getByTestId('consent-report')).toHaveText('Yes');
  await expect(conf.getByTestId('consent-marketing')).toHaveText('No');

  await page.reload();
  await expect(page.getByTestId('consent-report')).toHaveText('Yes');
  await expect(page.getByTestId('consent-marketing')).toHaveText('No');
});

test('AC2 edge: marketing-only consent is recorded independently of the report email', async ({ page }) => {
  await seedMockKey(page);
  await runAssessment(page);
  await page.getByLabel('Email address').fill('owner@example.com');
  await page.getByRole('checkbox', { name: 'Send me news and offers from the practice' }).click();
  await page.getByRole('button', { name: 'Save my choices' }).click();
  await expect(page.getByTestId('consent-report')).toHaveText('No');
  await expect(page.getByTestId('consent-marketing')).toHaveText('Yes');
});

test('AC2 edge: an invalid email is rejected and nothing is recorded', async ({ page }) => {
  await seedMockKey(page);
  await runAssessment(page);
  await page.getByLabel('Email address').fill('not-an-email');
  await page.getByRole('checkbox', { name: 'Email me my report' }).click();
  await page.getByRole('button', { name: 'Save my choices' }).click();
  await expect(page.getByText('Please enter a valid email address.')).toBeVisible();
  await expect(page.getByTestId('consent-confirmation')).toHaveCount(0);
});
