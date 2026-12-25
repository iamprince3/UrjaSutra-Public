import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('English shell renders the integrated demo release without production claims', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Understand your electricity');
  await expect(page.getByText('All-phase demo release')).toBeVisible();
  await expect(page.getByText('No official tariff rates, real utility telemetry')).toBeVisible();
});

test('Hindi shell changes localized text and direction metadata', async ({ page }) => {
  await page.goto('/hi');
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('अपनी बिजली समझें');
});

test('English shell has no serious or critical axe violations', async ({ page }) => {
  await page.goto('/en');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))).toEqual([]);
});
