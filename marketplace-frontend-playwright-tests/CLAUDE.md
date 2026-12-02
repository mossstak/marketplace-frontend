# Playwright E2E Rules (Roasters Market)

## Structure & Conventions
- **Page Objects (`tests/pages/`):** Keep all locators and UI interactions in POM classes (e.g., `ShopPage.ts`, `CheckoutPage.ts`). Specs in `tests/*.spec.ts` should only assert outcomes and orchestrate flows.
- **Auth State (`tests/auth.setup.ts`):** Reuse saved `storageState` files in `playwright/.auth/` instead of logging in through the UI in every spec.
- **Locators:** Prefer `getByRole`, `getByLabel`, and `getByText`. Avoid brittle CSS/XPath selectors.
- **Stripe Iframes:** Always isolate the two Stripe iframes separately:
  - Address: `page.frameLocator('iframe[title*="Secure address input frame"]')`
  - Payment: `page.frameLocator('iframe[title*="Secure payment input frame"]')`

## Execution & Token Hygiene
- Never read `node_modules/`, `playwright-report/`, `test-results/`, or `playwright/.auth/`.
- Run single targeted specs when verifying changes (`npx playwright test tests/<file>.spec.ts --project=chromium`) rather than the entire multi-browser suite.
- Do not modify `.env.local` or commit `playwright/.auth/*.json`.
- If `example.spec.ts` is unrelated boilerplate, ignore it unless asked to remove it.