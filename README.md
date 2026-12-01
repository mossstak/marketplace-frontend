# ☕ Roaster's Market — Coffee Marketplace Frontend

[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Connect_Express-635BFF?style=flat-square&logo=stripe)](https://stripe.com/)

A modern, full-featured specialty coffee marketplace frontend built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**. 

The platform bridges independent coffee roasters directly with coffee enthusiasts: roasters can set up digital storefronts, list single-origin and blend batches with detailed roast profiles, and manage payouts via Stripe Connect Express, while buyers enjoy a streamlined shopping and secure checkout experience.

> **Backend API Companion:** Built with ASP.NET Core (.NET 10 Web API), PostgreSQL, Cloudinary, and Stripe Connect.  
> - Repository: [mossstak/marketplace-api](https://github.com/mossstak/marketplace-api)  
> - Live Swagger Documentation: [Roaster's Market Swagger API](https://roastersmarket.onrender.com/swagger/index.html)  
> - Created by: **[Mostak Khan](https://github.com/mossstak)**

---

## 📑 Table of Contents

1. [Key Features](#-key-features)
2. [Role-Based Architecture](#-role-based-architecture)
3. [Tech Stack](#-tech-stack)
4. [Project Structure](#-project-structure)
5. [Getting Started & Installation](#-getting-started--installation)
6. [Environment Variables](#-environment-variables)
7. [Available Scripts](#-available-scripts)
8. [API & Services Integration](#-api--services-integration)
9. [Author & License](#-author--license)

---

## ✨ Key Features

### 🛒 Marketplace & Discovery
- **Dynamic Catalog & Search:** Browse specialty coffees with instant real-time search across product names, origins, and roaster names.
- **Catalog Filters & Sorting:** Filter by roast level, roaster, process, origin, and price range (with removable filter chips); sort by price or name; paginated at 12 products per page.
- **Detailed Coffee Profiles:** Product pages displaying comprehensive bean specs:
  - Roast level (Light, Medium, Dark)
  - Processing method (Washed, Natural, Honey, Anaerobic, etc.)
  - Origin, Region, Producer, Varietal, and Elevation / Altitude (MASL)
  - Tasting notes and Roast date
  - Multi-variant selector (bag sizes, grind options, unit pricing, stock status)
- **Roaster Storefronts:** Dedicated roaster directory and profile pages (`/roaster/[roasterId]`) showcasing roastery bio, location, verified badges, website, and social links.
- **Interactive Shopping Cart:** Client-side cart (`CartContext`) supporting multiple variants, quantities, and live price recalculations. Sellers are blocked from adding their own products.
- **Coffee Journal (Blog):** Public blog listing (`/blog`) and article pages (`/blog/[slug]`) covering coffee industry news.

### 💳 Stripe Connect & Express Checkout
- **Custom Stripe Elements Integration:** Uses `@stripe/react-stripe-js` with both `PaymentElement` and `AddressElement` for checkout and shipping address capture. Checkout requires a signed-in buyer.
- **Seller Express Payouts:** Stripe Connect Express onboarding (`onboarding-link`), account status monitoring (`chargesEnabled`, `payoutsEnabled`), and one-click access to the Stripe Express dashboard (`login-link`).
- **Multi-Roaster Orders:** A single checkout is split by the backend into per-roaster sub-orders ("packages"), each fulfilled, tracked, and refunded independently.
- **Refunds:** Full or partial refunds issued by roasters on their own orders and by admins across the platform, with refund history and remaining refundable amounts shown on each order.

### 🌓 UI / UX & Design
- **Theme Support:** Fully integrated dark and light modes powered by `next-themes`.
- **Typography:** Atkinson Hyperlegible Next (body), Fraunces (display), and Atkinson Hyperlegible Mono, loaded via `next/font/google`.
- **Responsive Layout:** Tailored experiences for mobile, tablet, and desktop viewports with collapsible navigation, mobile search, and drawer menus.
- **Accessible Components:** Built with Radix UI primitives (dialogs, alert dialogs) and Lucide icons, plus a skip-to-content link.

---

## 👥 Role-Based Architecture

The frontend provides dedicated layouts, navigation, and protected portals for three distinct user roles:

```mermaid
graph TD
    User([User / Visitor]) --> Auth{Authentication}
    Auth -->|Guest| PublicRoutes[Home / Shop / Roaster Directory / Blog / Cart]
    Auth -->|Buyer Role| BuyerPortal[Buyer Dashboard / My Orders / Package Cancellation / Checkout / Settings / Become a Roaster]
    Auth -->|Seller Role| SellerPortal[Seller Dashboard / Product Management / Cloudinary Uploads / Order Fulfillment & Refunds / Stripe Payouts]
    Auth -->|Admin Role| AdminPortal[Admin Dashboard / User Management / Roaster Verification / Order & Refund Admin / Blog Editor]
```

### 1. 🛍️ Buyer
- New accounts register as Buyers by default.
- Access purchase history grouped by checkout, with per-package status tracking (`Pending`, `Paid`, `Shipped`, `Delivered`, `Cancelled`, `Refunded`), carrier and tracking number, and refund notices.
- Cancel pending packages with automatic backend stock restoration.
- Update personal info, upload a profile image, and change passwords in `/settings`.
- Password recovery via `/forgot-password` and `/reset-password`.
- Upgrade to a seller account via `/become-roaster`, which leads into Stripe Connect onboarding.

### 2. ☕ Seller (Roaster)
- **Profile Gate:** Automatic verification checking completeness before listing products (`SellerProfileGate`).
- **Storefront Editor:** Update public company details, bio, city, country, website, and Instagram handle.
- **Product Management:**
  - Create, view, edit, and delete coffee listings.
  - Multi-variant configuration (weight, stock quantity, pricing).
  - Direct Cloudinary image upload pipeline with backend-signed signatures (`useSellerImagePicker`).
- **Order Fulfillment:** Dashboard of customer orders; mark orders as shipped with carrier and tracking number (`ShippingModal`).
- **Refunds:** Issue full or partial refunds with a reason and confirmation step (`RefundModal`).
- **Payouts Portal:** Connect bank accounts, verify identity via Stripe Express, and check payout statuses (`/seller/dashboard/payouts`).
- `/roaster/dashboard/*` is rewritten to `/seller/dashboard/*` in `next.config.ts`.

### 3. 🛡️ Admin
- View admin account details on the dashboard overview.
- **User Management:** List all users, edit details and roles inline, and delete accounts (`/admin/dashboard/view-users`).
- **Roaster Verification:** Approve, reject, or reset roaster storefronts to pending before they appear publicly (`/admin/dashboard/verify-roasters`).
- **Order Administration:** Platform-wide order view with admin refund overrides (`/admin/dashboard/orders`).
- **Blog Editor:** Create, edit, and delete coffee industry news posts (`/admin/blog`).

---

## 🛠 Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, Server & Client Components) |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) |
| **UI Library** | [React 18](https://react.dev/), [shadcn/ui](https://ui.shadcn.com/), [Radix UI](https://www.radix-ui.com/), [Lucide Icons](https://lucide.dev/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/), `tw-animate-css`, `class-variance-authority`, `clsx` + `tailwind-merge` |
| **Theming** | [next-themes](https://github.com/pacocoursey/next-themes) |
| **HTTP Client** | [Axios](https://axios-http.com/) (JWT interceptors, auto token invalidation, friendly network-error messages) |
| **Payments** | [Stripe.js](https://stripe.com/docs/js) & [Stripe React](https://stripe.com/docs/stripe-js/react) |
| **Asset CDN** | [Cloudinary](https://cloudinary.com/) (Direct secure signed image uploads) |

---

## 📁 Project Structure

```text
marketplace-frontend/
├── public/                     # Static assets and public media
├── src/
│   ├── api/
│   │   └── api.ts              # Axios instance, baseURL config & JWT interceptors
│   ├── app/                    # Next.js App Router routes
│   │   ├── admin/
│   │   │   ├── blog/           # Admin blog post editor
│   │   │   └── dashboard/      # Overview, view-users, verify-roasters, orders
│   │   ├── become-roaster/     # Buyer → roaster upgrade & Stripe onboarding
│   │   ├── blog/               # Blog listing & [slug] article pages
│   │   ├── buyer/
│   │   │   └── dashboard/      # Buyer order history and package tracking
│   │   ├── cart/               # Shopping cart view
│   │   ├── checkout/           # Stripe payment & address checkout flow
│   │   ├── forgot-password/    # Request a password reset email
│   │   ├── login/              # User authentication page
│   │   ├── register/           # Account registration (Buyer by default)
│   │   ├── reset-password/     # Set a new password from a reset link
│   │   ├── roaster/            # Roaster directory, [roasterId] storefronts, dashboard alias
│   │   ├── seller/
│   │   │   ├── dashboard/      # Overview, create/view/edit products, order, profile, payouts
│   │   │   └── payouts/        # Redirects to /seller/dashboard/payouts
│   │   ├── settings/           # Personal info, profile image & password update
│   │   ├── shop/               # Product catalog & [productId] detail view
│   │   ├── globals.css         # Global Tailwind CSS stylesheet & theme tokens
│   │   ├── layout.tsx          # Root layout with fonts, ThemeProvider & CartProvider
│   │   └── page.tsx            # Landing homepage with Hero & Featured Roasters
│   ├── auth/
│   │   ├── auth.ts             # JWT token storage and authentication helpers
│   │   └── roleredirect.ts     # Role-based dashboard redirection logic
│   ├── components/
│   │   ├── images/             # Cloudinary upload picker, gallery & primary image selector
│   │   ├── settings/           # PersonalInfoForm & ProfileImageUploader
│   │   ├── theme/              # Dark/light theme provider and switcher button
│   │   ├── ui/                 # shadcn primitives (alert-dialog, button, card)
│   │   ├── BecomeRoasterModal.tsx # Roaster upgrade dialog
│   │   ├── Cart.tsx            # Cart list component
│   │   ├── CatalogFilters.tsx  # Shop filters, filter chips & sorting
│   │   ├── ChangePasswordForm.tsx
│   │   ├── CustomSelect.tsx    # Styled select control
│   │   ├── DashboardPage.tsx   # Shared dashboard page wrapper
│   │   ├── DropdownAccount.tsx # User profile menu & logout control
│   │   ├── Header.tsx          # Responsive sticky navigation bar with search
│   │   ├── Heading.tsx         # Section heading component
│   │   ├── Hero.tsx            # Homepage hero banner
│   │   ├── OrderCard.tsx       # Order summary card
│   │   ├── OrderRefundBanner.tsx # Refund status notice on orders
│   │   ├── Pagination.tsx      # Catalog pagination controls
│   │   ├── PortalTooltip.tsx   # Portal-rendered tooltip
│   │   ├── ProductDetailClient.tsx # Variant picker & Add-to-Cart logic
│   │   ├── ProductGrid.tsx     # Product card grid
│   │   ├── RefundModal.tsx     # Full/partial refund dialog
│   │   ├── RoasterCarousel.tsx # Featured roasters carousel slider
│   │   ├── SearchBar.tsx       # Live search input component
│   │   ├── SellerProfileGate.tsx # Guard ensuring seller profile completeness
│   │   ├── ShippingModal.tsx   # Carrier & tracking number dialog
│   │   ├── ShopCatalog.tsx     # Catalog search, filtering, sorting & pagination
│   │   └── StripeCheckoutForm.tsx # Stripe Elements checkout wrapper
│   ├── context/
│   │   └── CartContext.tsx     # React Context for global shopping cart state
│   ├── hooks/
│   │   └── useSellerImagePicker.ts # Custom hook for Cloudinary signing & upload
│   ├── lib/
│   │   ├── blog.ts             # Blog API helpers (CRUD) & date formatting
│   │   ├── coffee.ts           # Roast level & process constants
│   │   ├── stripe.ts           # Stripe client loader initialization
│   │   └── utils.ts            # Class merging and utility helpers (clsx/twMerge)
│   ├── utils/
│   │   └── formatters.ts       # Order status & address formatters
│   ├── paths.ts                # Route path constants
│   └── types/                  # TypeScript types (Product, Roaster, User, Images, Blog, Order)
├── components.json             # shadcn/ui configuration
├── next.config.ts              # Remote image patterns, standalone output & route rewrites
├── package.json                # Project dependencies and npm scripts
├── tsconfig.json               # TypeScript configuration
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started & Installation

### Prerequisites
- **Node.js**: `v20.9.0` or higher (required by Next.js 16)
- **Package Manager**: `npm`, `pnpm`, or `yarn`
- Running instance of the **ASP.NET Core Backend API** (locally or remote)

### 1. Clone the Repository
```bash
git clone https://github.com/mossstak/marketplace-frontend.git
cd marketplace-frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the root directory with your configuration:

```env
# Backend API Base URL
NEXT_PUBLIC_API_URL=http://localhost:5000

# Stripe Publishable Key (from Stripe Dashboard)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### 4. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## ⚙️ Environment Variables

| Variable | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | **Yes** | Base endpoint for the backend ASP.NET API | `http://localhost:5000` or `https://roastersmarket.onrender.com` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | **Yes** | Stripe Publishable API Key for Stripe Elements | `pk_test_51...` |
| `BUILD_STANDALONE` | No | Set to `'true'` if generating a standalone Docker build | `true` |

---

## 📜 Available Scripts

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `dev` | `npm run dev` | Starts Next.js development server on `http://localhost:3000` with hot-reloading |
| `build` | `npm run build` | Compiles and builds the production bundle |
| `start` | `npm run start` | Runs the production build server |
| `lint` | `npm run lint` | Runs ESLint (`eslint-config-next`) |

---

## 🔗 API & Services Integration

- **Backend API Communication:**
  The frontend uses an Axios client instance configured in [`src/api/api.ts`](src/api/api.ts) with a 60s timeout to tolerate hosted API cold starts. It automatically attaches the JWT bearer token stored in `localStorage` to all authenticated requests, clears the session on 401 responses, and replaces raw network/timeout errors with user-friendly messages.
- **Image Management:**
  Image uploading uses a signed direct upload workflow to **Cloudinary**. The frontend requests a short-lived signature from the backend (`/seller/images/sign` for product images, `/User/profile-image/sign` for avatars), uploads directly to Cloudinary's API, then registers the resulting public URL and ID with the backend.
- **Payment Processing:**
  Stripe Payment Intents are generated dynamically on order initiation (`/api/StripeConnect/create-payment-intent`) and confirmed on the client side before recording the finalized order with its shipping address (`/Order/place`).
- **Stripe Connect:** Sellers onboard and manage payouts via `/api/StripeConnect/onboarding-link`, `/api/StripeConnect/account-status`, and `/api/StripeConnect/login-link`.
- **Refunds:** Roasters refund via `/api/roaster/orders/{id}/refund`; admins via `/api/admin/orders/{subOrderId}/refund`.
- **Blog:** Posts are served from `/Blog/all` and `/Blog/{slug}`; admins manage them via `POST`/`PUT`/`DELETE /Blog`.

---

## 📄 Author & License

Created with ❤️ by **[Mostak Khan](https://github.com/mossstak)**.  
Feel free to open issues and submit pull requests to contribute!

