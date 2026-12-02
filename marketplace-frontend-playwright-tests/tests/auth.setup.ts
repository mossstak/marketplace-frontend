import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/seller.json';
const buyerAuthFile = 'playwright/.auth/buyer.json';

setup('authenticate as seller', async ({ page }) => {
  // Uses baseURL from playwright.config.ts
  await page.goto('/login');

  // Fill in credentials
  await page.locator('input[type="email"], input[name="email"]').fill(process.env.TEST_SELLER_EMAIL || '');
  await page.locator('input[type="password"], input[name="password"]').fill(process.env.TEST_SELLER_PASSWORD || '');
  await page.getByRole('button', { name: /sign in|log in/i }).click();

  // The app sends accounts with the Seller role to /seller/dashboard (others go to /buyer/dashboard)
  await page.waitForURL(/\/(seller|buyer|admin)\/dashboard/);
  await expect(
    page,
    'TEST_SELLER_EMAIL has no Seller role; use a seeded roaster account (see Backend/Data/DataSeeder.cs)',
  ).toHaveURL(/\/seller\/dashboard/);

  // Save the full storage state (cookies + localStorage)
  await page.context().storageState({ path: authFile });
});

setup('authenticate as buyer', async ({ page }) => {
  setup.skip(
    !process.env.TEST_BUYER_EMAIL || !process.env.TEST_BUYER_PASSWORD,
    'TEST_BUYER_EMAIL / TEST_BUYER_PASSWORD not set in .env.local',
  );

  await page.goto('/login');

  // Login inputs have no accessible labels, so match on type/name (same as the seller login)
  await page.locator('input[type="email"], input[name="email"]').fill(process.env.TEST_BUYER_EMAIL!);
  await page.locator('input[type="password"], input[name="password"]').fill(process.env.TEST_BUYER_PASSWORD!);
  await page.getByRole('button', { name: /sign in|log in/i }).click();

  await page.waitForURL('**/buyer/dashboard**');
  await expect(page).toHaveURL(/\/buyer\/dashboard/);

  await page.context().storageState({ path: buyerAuthFile });
});
