# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A two-sided marketplace; neither side leads.

- **Buyers:** specialty coffee enthusiasts discovering and buying beans directly from independent roasters. They browse the catalog, compare bean specs, add variants to a cart, check out with Stripe, and track or cancel orders.
- **Roasters (sellers):** small independent roasteries that want a storefront and payouts without building their own shop. They complete a profile, get verified, list coffees with variants, fulfil orders, and manage Stripe Connect Express payouts.
- **Admin:** platform operator who verifies roasters, manages users, reviews orders, and writes blog posts.

## Product Purpose

Roaster's Market connects independent specialty roasters directly with coffee buyers. Success means a buyer can find a coffee by origin, roast, or roaster and buy it in a few steps, and a roaster can go from sign-up to verified, listed, and paid without outside help.

## Positioning

- **Direct from the roaster:** buyers purchase from the roaster itself; payment goes to them through Stripe Connect destination charges with a platform fee.
- **Deep bean specs:** every listing can carry origin, region, producer, varietal, process, altitude (MASL), roast level, roast date, and tasting notes.
- **Verified roasters:** an admin verifies a roaster before they sell.
- **Weekly featured coffee:** one coffee rotates onto the homepage each week.

## Operating Context

- Public: home (weekly featured coffee, featured roasters carousel), shop catalog with search and filters, product detail with variant picker, roaster directory and storefronts, blog, cart, checkout.
- Buyer: dashboard with order history, status (Pending, Paid, Shipped, Cancelled), cancellation and refund requests, settings.
- Seller: profile gate, storefront editor, product create/edit/view with Cloudinary image uploads, order fulfilment (mark as shipped), payouts.
- Admin: dashboard, verify roasters, view users, orders, blog management.
- "Become a roaster" upgrade flow for existing accounts; default country United Kingdom.

## Capabilities and Constraints

- Next.js App Router, TypeScript strict, Tailwind CSS v4, Radix UI, Lucide icons, next-themes (light and dark modes both supported).
- Backend: separate ASP.NET Core API (PostgreSQL, Cloudinary, Stripe Connect); the frontend consumes it via Axios with JWT auth.
- Terminology: "roaster" is the public name for a seller; routes use both `roaster` and `seller`.
- This is a **portfolio / demo** project: roasters and products are test or seeded data, and Stripe runs in test mode.

## Brand Commitments

- Name: Roaster's Market.
- Creator credit: Mostak Khan.

## Evidence on Hand

- No real roasters, customers, orders, testimonials, reviews, or sales figures exist. Future work must not invent them or present demo data as real.
- Product and roaster images come from Cloudinary uploads made through the seller flow.

## Product Principles

1. Serve both sides equally: every buyer-facing improvement should have a roaster-side counterpart that keeps listing and fulfilment easy.
2. The coffee's specs are the product: origin, process, roast date, and tasting notes get the prominence a generic shop gives to price.
3. The roaster stays visible: the buyer should always know which independent roaster they are buying from.
4. Trust through verification, not claims: show verified status and real data; never fabricate social proof.
