import { test, expect } from '@playwright/test';
import { ShopPage } from './pages/ShopPage';

test.describe('Shop Catalog Journey', () => {
  test('should display shop products', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto();
    await expect(page).toHaveURL(/.*shop/);
  });
});