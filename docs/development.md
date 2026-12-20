# Local development

Use Node.js 22 (the version used in CI) and npm. The installed framework requires at least Node 20.9. Start in the `techshop-frontend` directory.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Set `NEXT_PUBLIC_API_URL` in `.env.local` if the API runs somewhere other than `http://localhost:4000/api`. Restart after changing environment variables. Leave `NEXT_PUBLIC_BASE_PATH` unset for local development.

## Verify a change

Stop the dev server before previewing a production build on the same port.

```sh
npm run lint
npm run typecheck
npm run build
npm test
npm start
```

`npm test` checks the exported HTML in `out/` for broken local links, images and scripts. Run it after building. `npm start` serves the local export. It does not start the API.

For a manual check, switch themes, search by product name, combine a category with the discount filter and reload the cart after changing quantities. With a test API, verify login, address editing, checkout, order history and the contact inbox. Use test accounts and products since the forms write real data.

## Conventions

- Use the `@/` alias for imports from `src/`. Keep page components small. Add `"use client"` to components that need hooks, browser APIs or events.
- Use `Link` for internal routes. Use `Image` and `withBase()` for local WebP paths. See [deployment](deployment.md) for subdirectory hosting.
- Keep the Persian RTL layout. Use theme tokens from `tailwind.config.ts` and `globals.css`, with `toPersianPrice()` and `toPersianDigits()` for display.
- Use [shared validators](forms.md), accessible names for icon buttons, and `aria-invalid` on invalid inputs.
- Keep helpers for the static catalog in `src/lib/api.ts` and HTTP logic in `src/lib/apiClient.ts`. Check [catalog setup](data-model.md#checkout-setup) before changing an ID.

## Troubleshooting

- If a component cannot be serialized, pass a slug across the server boundary and resolve its icon inside the component.
- If the theme flashes, check the script in `src/app/layout.tsx` and the initial HTML theme.
- Vazirmatn ships through `@fontsource-variable/vazirmatn`. The build can load the font from installed dependencies.
- Keep `.next/`, `out/`, `node_modules/`, `.env.local` and `*.tsbuildinfo` out of Git. These are local settings or generated files.
