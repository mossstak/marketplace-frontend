import { test, expect } from '@playwright/test';
import { ShopPage } from './pages/ShopPage';
import { CheckoutPage, TEST_CARDS, ShippingAddress } from './pages/CheckoutPage';
import { SellerProductApi } from './api/SellerProductApi';

const address: ShippingAddress = {
    name: 'Test Buyer',
    line1: '10 Downing Street',
    city: 'London',
    postalCode: 'SW1A 2AA',
    country: 'GB',
};

const validCard = { expiry: '12 / 34', cvc: '123' };

// Every test uses the same buyer account (one server-side cart), so don't run them in parallel
test.describe.configure({ mode: 'serial' });

test.describe('Checkout - Stripe Address + Payment Elements', () => {
    // Filling both Stripe iframes plus a real test-mode payment takes longer than the 30s default
    test.describe.configure({ timeout: 90_000 });

    let checkout: CheckoutPage;
    let productId: number;

    // Successful checkouts use up real stock, so top it up via the seller API before each run
    test.beforeAll(async () => {
        const sellerApi = await SellerProductApi.fromStorageState();
        try {
            productId = (await sellerApi.ensureCheckoutStock()).id;
        } finally {
            await sellerApi.dispose();
        }
    });

    test.beforeEach(async ({ page }) => {
        const shop = new ShopPage(page);
        await shop.addProductToCart(productId);
        await shop.goToCheckout();

        checkout = new CheckoutPage(page);
        await expect(checkout.payNowButton).toBeVisible();
    });

    test('successful payment redirects to buyer dashboard', async ({ page }) => {
        await checkout.fillAddress(address);
        await checkout.fillCard({ number: TEST_CARDS.success, ...validCard });
        await checkout.payNow();

        await expect(page).toHaveURL(/\/buyer\/dashboard/, { timeout: 30_000 });
    });

    test('declined card shows error banner and stays on checkout', async ({ page }) => {
        await checkout.fillAddress(address);
        await checkout.fillCard({ number: TEST_CARDS.declined, ...validCard });
        await checkout.payNow();

        await expect(checkout.errorBanner).toBeVisible({ timeout: 20_000 });
        await expect(checkout.errorBanner).toContainText(/declined/i);
        await expect(page).not.toHaveURL(/\/buyer\/dashboard/);
    });

    test('insufficient funds shows error banner', async () => {
        await checkout.fillAddress(address);
        await checkout.fillCard({ number: TEST_CARDS.insufficientFunds, ...validCard });
        await checkout.payNow();

        await expect(checkout.errorBanner).toBeVisible({ timeout: 20_000 });
        await expect(checkout.errorBanner).toContainText(/insufficient funds|declined/i);
    });
});
