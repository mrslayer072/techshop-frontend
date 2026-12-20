# TechShop (تک‌شاپ)

TechShop is a Persian, right-to-left electronics storefront built with Next.js 16, React 19, TypeScript and Tailwind CSS.

## Run locally

Use Node.js 22 and npm. From the project folder run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Browsing, product search, filters, theme switching and the cart work with the bundled catalog.

Sign-in, profiles, address management, orders and contact messages use the separate `techshop-api` service. The frontend defaults to `http://localhost:4000/api`. To change it, copy `.env.local.example` to `.env.local`, edit `NEXT_PUBLIC_API_URL` and restart the dev server.

**Before testing checkout**, match each storefront product ID to a product slug in the API. The example database seed contains a different catalog. See [catalog setup](docs/data-model.md#checkout-setup).

## Check and preview

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check source files with ESLint |
| `npm run typecheck` | Check TypeScript |
| `npm run build` | Generate the static site in `out/` |
| `npm test` | Check links, images and scripts in the built pages |
| `npm start` | Preview the last local build on port 3000 |

## Project guide

- [Architecture](docs/architecture.md) covers routes, API requests and browser storage.
- [Development](docs/development.md) covers local checks and conventions.
- [Catalog](docs/data-model.md) explains how to add products and match the backend.
- [Forms](docs/forms.md) describes validation and digit handling.
- [Deployment](docs/deployment.md) covers the GitHub Pages path and public API URL.

## License

No public license is granted. All rights reserved by the repository owner.
