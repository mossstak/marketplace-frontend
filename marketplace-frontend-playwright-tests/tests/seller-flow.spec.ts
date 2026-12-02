import { test, expect } from '@playwright/test';

test.describe('Seller Dashboard - Local E2E Suite', () => {
  test('should display seller dashboard and products', async ({ page }) => {
    // 1. Navigate to the dashboard
    await page.goto('/seller/dashboard');

    // 2. Ensure we stayed on dashboard and didn't get kicked back to /login
    await expect(page).toHaveURL(/.*seller\/dashboard/);

    // 3. Assert on a known dashboard element or heading
    await expect(page.getByRole('heading', { level: 1 }).or(page.getByText(/dashboard|products|storefront/i)).first()).toBeVisible({ timeout: 10000 });
  });
});