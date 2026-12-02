import { Page, Locator, FrameLocator } from '@playwright/test';

export interface ShippingAddress {
    name: string;
    line1: string;
    city: string;
    postalCode: string;
    /** ISO country code for the AddressElement country <select>, e.g. 'US', 'GB'. */
    country?: string;
    /** Only shown by Stripe for some countries (e.g. 'CA' for US). */
    state?: string;
}

export interface CardDetails {
    number: string;
    expiry: string; // "MM / YY"
    cvc: string;
    postalCode?: string;
}

export const TEST_CARDS = {
    success: '4242424242424242',
    declined: '4000000000000002',
    insufficientFunds: '4000000000009995',
} as const;

export class CheckoutPage {
    readonly page: Page;
    readonly addressFrame: FrameLocator;
    readonly paymentFrame: FrameLocator;
    readonly payNowButton: Locator;
    readonly errorBanner: Locator;

    constructor(page: Page) {
        this.page = page;
        // Two separate Stripe iframes; never mix their locators
        this.addressFrame = page.frameLocator('iframe[title*="Secure address input frame"]');
        // Stripe sometimes mounts a second frame with the same title; the visible PaymentElement is the first
        this.paymentFrame = page.frameLocator('iframe[title*="Secure payment input frame"]').first();
        this.payNowButton = page.getByRole('button', { name: 'Pay Now' });
        // App-rendered error banner (no accessible role/label in the app today)
        this.errorBanner = page.locator('form div.text-red-500');
    }

    async goto() {
        await this.page.goto('/checkout');
    }

    async fillAddress(address: ShippingAddress) {
        const f = this.addressFrame;

        if (address.country) {
            await f.getByRole('combobox', { name: 'Country or region' }).selectOption(address.country);
        }
        await f.getByRole('textbox', { name: 'Full name' }).fill(address.name);

        // Starts as a single "Address" autocomplete; Escape dismisses it and reveals the full fields
        // (fill() doesn't trigger it, so type the address character by character)
        const autocomplete = f.getByRole('combobox', { name: 'Address' });
        await autocomplete.click();
        await autocomplete.pressSequentially(address.line1, { delay: 30 });
        await f.getByRole('listbox').waitFor({ timeout: 5_000 }).catch(() => {});
        await autocomplete.press('Escape');
        await f.getByRole('combobox', { name: 'Address line 1' }).waitFor();

        await f.getByRole('textbox', { name: 'Town or city' }).fill(address.city);
        await f.getByRole('textbox', { name: /postal code|zip/i }).fill(address.postalCode);

        if (address.state) {
            await f.getByLabel(/state|province/i).selectOption(address.state);
        }
    }

    async fillCard(card: CardDetails) {
        const f = this.paymentFrame;

        // PaymentElement is an accordion (Card, Klarna, Revolut Pay, ...). Stripe sometimes expands Card by
        // itself shortly after load, so a one-off "is it collapsed? then click" check can collapse it again.
        // Instead, keep expanding Card until the card number field shows up.
        const cardOption = f.getByRole('button', { name: 'Card', exact: true });
        const cardNumber = f.getByRole('textbox', { name: 'Card number' });
        await cardOption.waitFor();
        for (let attempt = 0; attempt < 3; attempt++) {
            const shown = await cardNumber
                .waitFor({ state: 'visible', timeout: 2_000 })
                .then(() => true, () => false);
            if (shown) break;
            if ((await cardOption.getAttribute('aria-expanded')) !== 'true') {
                await cardOption.click();
            }
        }

        await cardNumber.fill(card.number);
        await f.getByRole('textbox', { name: /expiry date|expiration/i }).fill(card.expiry);
        await f.getByRole('textbox', { name: 'Security code' }).fill(card.cvc);

        // Stripe shows its own postal code field only if billing details aren't collected elsewhere
        const zip = f.getByLabel(/zip|postal code/i);
        if (card.postalCode && (await zip.isVisible().catch(() => false))) {
            await zip.fill(card.postalCode);
        }
    }

    async payNow() {
        // Once the card is complete, PaymentElement expands (Link "save my info" section) over ~0.5s,
        // pushing Pay Now down. Wait for that resize to finish first.
        await this.waitForPaymentElementToSettle();

        // Pay Now is usually below the fold. If Playwright scrolls and clicks in one go, Chromium can
        // route the click to the Stripe iframe that was at that spot before the scroll (cross-origin
        // iframe hit-testing lags a frame behind), so nothing happens. Scroll, let it repaint, then click.
        await this.payNowButton.scrollIntoViewIfNeeded();
        await this.page.evaluate(
            () => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
        );
        await this.page.waitForTimeout(250);
        await this.payNowButton.click();
    }

    private async waitForPaymentElementToSettle(stableForMs = 500, timeoutMs = 10_000) {
        const frame = this.page.locator('iframe[title*="Secure payment input frame"]').first();
        const deadline = Date.now() + timeoutMs;
        let lastHeight = -1;
        let stableSince = Date.now();
        while (Date.now() < deadline) {
            const height = (await frame.boundingBox())?.height ?? -1;
            if (height !== lastHeight) {
                lastHeight = height;
                stableSince = Date.now();
            } else if (Date.now() - stableSince >= stableForMs) {
                return;
            }
            await this.page.waitForTimeout(50);
        }
    }
}
