import { test, expect } from '@playwright/test';

test.describe('Roaster\'s Market - Guest & Cart Journey', () => {
    test('Should display homepage banner and featured roaster', async ({ page}) => {
        await page.goto('/');
        await expect(page.getByRole('heading', {name: /Find your next\s+favourite coffee/i })).toBeVisible();

        //Verify featureed roaster section
        await expect(page.getByRole('heading', {name: /Featured Roaster/i})).toBeVisible();
        await expect(page.getByText('Bloom Roasters')).toBeVisible();
    });

    test('should open empty shopping cart drawer', async ({ page }) => {
        await page.goto('/');
        const cartButton = page.getByRole('button', { name: /cart/i });
        if (await cartButton.isVisible()) {
            await cartButton.click();
        }
        await expect(page.getByRole('heading', { name: 'Your cart is empty' })).toBeVisible();
    });
});