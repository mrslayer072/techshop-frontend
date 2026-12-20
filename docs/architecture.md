# Architecture

The Next.js App Router exports the storefront to `out/`. The host serves HTML, JavaScript, styles, fonts and WebP files. The browser calls the separate TechShop API for account and order data.

## Routes

| Route | Data and behavior |
| --- | --- |
| `/` | Home search, hero, special offers and category rows |
| `/products` | Catalog filtering by `category`, `search` and `discount`, with local sorting |
| `/products/[id]` | One exported page per product ID, including specs and related products |
| `/cart` | Local quantities, totals and the checkout link |
| `/login`, `/register` | Authentication with a local return path |
| `/profile` | Personal details, password, addresses and orders |
| `/checkout` | Saved addresses, payment selection, final review and order confirmation |
| `/about`, `/contact` | Store information and contact form |

## Catalog and API

`src/lib/api.ts` searches and filters `src/data/products.ts`. Static product pages use `generateStaticParams`. The catalog can build without an API connection. Changes to products in the admin panel do not automatically update these pages.

`src/lib/apiClient.ts` sends JSON to `NEXT_PUBLIC_API_URL`, unwraps the response and handles API errors. Concurrent requests share a token refresh. A rejected refresh clears the expired session. A temporary outage leaves the cached session available.

`AuthGate` redirects signed-out shoppers to login before showing profile or checkout. The API enforces access control. Profile and checkout share the address book and dialog.

At review, checkout resolves product slugs, checks quantities and displays current prices. The order request includes database product IDs, quantities, address ID and payment method. The API checks stock and computes the order total. The frontend clears the purchased cart after receiving an order number.

## Browser state

The root layout installs the three providers from `src/context/`. They use `src/lib/browserStorage.ts` to read saved values after hydration, synchronize tabs and fall back to memory when storage is unavailable.

| Provider | Storage key | Contents |
| --- | --- | --- |
| Theme | `theme` | Light or dark preference, with a system default |
| Cart | `techshop_cart_v1` | Product snapshots and quantities, up to 10 units per item |
| Auth | `techshop_auth_v1` | User profile and rotating access and refresh tokens |

The theme script sets the initial HTML theme before hydration. Tailwind uses RGB variables in `src/app/globals.css`, which support opacity modifiers like `bg-bg-primary/60`.

## Integration limits

- Online checkout records the payment method. This repository has no payment gateway.
- The discount code field has no coupon API. The existing catalog sale prices apply directly.
- The wishlist button tracks the current page’s selection. The footer social links still need the store’s account URLs.
