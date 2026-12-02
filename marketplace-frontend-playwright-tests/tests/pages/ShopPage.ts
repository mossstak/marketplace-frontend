import { Page, Locator } from '@playwright/test';

export class ShopPage {
    readonly page: Page;
    readonly searchInput: Locator;
    readonly productCards: Locator;
    readonly cartDrawerButton: Locator;
    readonly addToCartButton: Locator;
    readonly checkoutButton: Locator;

    constructor(page: Page){
        this.page = page;
        this.searchInput = page.getByPlaceholder(/search/i);
        // Each product in the catalog list is a link to /shop/<id>
        this.productCards = page.getByRole('main').getByRole('list').getByRole('link');
        this.cartDrawerButton = page.getByRole('button', { name: 'Shopping Cart' });
        this.addToCartButton = page.getByRole('button', { name: 'Add to Cart' });
        // "Checkout" link inside the cart drawer
        this.checkoutButton = page.getByRole('link', { name: 'Checkout' });
    }

    async goto() {
        await this.page.goto('/shop');
    }

    async gotoProduct(productId: number) {
        await this.page.goto(`/shop/${productId}`);
    }

    /** On a product page: adds the selected size to the cart (this opens the cart drawer). */
    async addToCart() {
        await this.addToCartButton.click();
    }

    /** Opens the first product on the shop page and adds it to the cart. */
    async addFirstProductToCart() {
        await this.productCards.first().click();
        await this.page.waitForURL(/\/shop\/[^/]+$/);
        await this.addToCart();
    }

    /** Opens a specific product and adds it to the cart. */
    async addProductToCart(productId: number) {
        await this.gotoProduct(productId);
        await this.addToCart();
    }

    /** Goes to checkout from the cart drawer, opening the drawer first if it's closed. */
    async goToCheckout() {
        // "Add to Cart" opens the drawer with an animation; give it a moment before opening it ourselves
        const drawerOpened = await this.checkoutButton
            .waitFor({ state: 'visible', timeout: 5_000 })
            .then(() => true, () => false);
        if (!drawerOpened) {
            await this.cartDrawerButton.click();
        }
        await this.checkoutButton.click();
        await this.page.waitForURL('**/checkout**');
    }
}
