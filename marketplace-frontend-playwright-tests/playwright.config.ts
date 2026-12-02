import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env.local') });

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  use: {
    baseURL: process.env.BASE_URL || 'https://roastersmarket.vercel.app' || 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev',
    url: process.env.BASE_URL,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /.*auth\.setup\.ts/,
    },
    {
      name: 'seller-chromium',
      // Matches seller-flow or anything in a seller folder
      testMatch: [/.*seller-flow\.spec\.ts/],
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/seller.json',
      },
      dependencies: ['setup'],
    },
    {
      name: 'buyer-chromium',
      testMatch: [/.*checkout\.spec\.ts/],
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/buyer.json',
      },
      dependencies: ['setup'],
    },
    {
      name: 'guest-chromium',
      // Allow marketplace.spec.ts, shop.spec.ts, and all general *.spec.ts tests
      testMatch: /.*(?<!seller-flow|checkout)\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});