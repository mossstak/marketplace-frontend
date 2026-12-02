import { APIRequestContext, request } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/** Backend API (ASP.NET) base URL. Set API_URL in CI if it differs from the frontend's NEXT_PUBLIC_API_URL. */
export const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const SELLER_STORAGE_STATE = path.resolve(__dirname, '../../playwright/.auth/seller.json');

export interface SellerVariant {
    id: number;
    size: string;
    price: number;
    quantity: number;
}

export interface SellerProduct {
    id: number;
    productName: string;
    variants: SellerVariant[];
}

/** The app keeps its JWT in localStorage.token, so it's part of the saved storageState. */
function tokenFromStorageState(file: string): string {
    if (!fs.existsSync(file)) {
        throw new Error(`${file} not found. The "setup" project must run first (it logs in as TEST_SELLER).`);
    }
    const state = JSON.parse(fs.readFileSync(file, 'utf8'));
    const entry = (state.origins ?? [])
        .flatMap((o: { localStorage?: { name: string; value: string }[] }) => o.localStorage ?? [])
        .find((e: { name: string }) => e.name === 'token');
    if (!entry?.value) {
        throw new Error(`No "token" in localStorage of ${file}. Did the seller login succeed?`);
    }
    return entry.value;
}

/** Seller-side product API, authenticated with the saved seller storageState. */
export class SellerProductApi {
    private constructor(private readonly api: APIRequestContext) {}

    static async fromStorageState(file = SELLER_STORAGE_STATE): Promise<SellerProductApi> {
        const api = await request.newContext({
            baseURL: API_URL,
            extraHTTPHeaders: { Authorization: `Bearer ${tokenFromStorageState(file)}` },
        });
        return new SellerProductApi(api);
    }

    async myProducts(): Promise<SellerProduct[]> {
        const res = await this.api.get('/Product/me');
        if (res.status() === 401 || res.status() === 403) {
            throw new Error(
                `GET ${API_URL}/Product/me returned ${res.status()}. TEST_SELLER_EMAIL must be an account with the ` +
                    `Seller role that owns products, e.g. a seeded roaster from Backend/Data/DataSeeder.cs.`,
            );
        }
        if (!res.ok()) {
            throw new Error(`GET ${API_URL}/Product/me failed: ${res.status()} ${await res.text()}`);
        }
        return res.json();
    }

    async setVariantQuantity(variantId: number, quantity: number): Promise<void> {
        const res = await this.api.patch(`/Product/variant/${variantId}`, { data: { quantity } });
        if (!res.ok()) {
            throw new Error(`PATCH ${API_URL}/Product/variant/${variantId} failed: ${res.status()} ${await res.text()}`);
        }
    }

    /**
     * Picks one of the seller's products (TEST_CHECKOUT_PRODUCT_ID, or the first one with variants)
     * and tops every variant up to `restockTo` if it has fewer than `minQuantity` left.
     */
    async ensureCheckoutStock({ minQuantity = 20, restockTo = 100 } = {}): Promise<SellerProduct> {
        const products = await this.myProducts();
        const wantedId = process.env.TEST_CHECKOUT_PRODUCT_ID ? Number(process.env.TEST_CHECKOUT_PRODUCT_ID) : undefined;
        const product = wantedId
            ? products.find(p => p.id === wantedId)
            : products.find(p => p.variants.length > 0);

        if (!product) {
            throw new Error(
                wantedId
                    ? `TEST_CHECKOUT_PRODUCT_ID=${wantedId} is not one of the TEST_SELLER's products.`
                    : 'TEST_SELLER owns no products with variants to use for checkout tests.',
            );
        }

        for (const variant of product.variants) {
            if (variant.quantity < minQuantity) {
                await this.setVariantQuantity(variant.id, restockTo);
            }
        }
        return product;
    }

    async dispose(): Promise<void> {
        await this.api.dispose();
    }
}
