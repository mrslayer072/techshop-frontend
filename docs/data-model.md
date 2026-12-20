# Product catalog

The storefront reads [products.ts](../src/data/products.ts) and builds a static page for every product. [categories.ts](../src/data/categories.ts) supplies category names and icons for navigation, filters, the footer and the home page.

## Checkout setup

The storefront uses a readable ID like `edge-17-fusion` for URLs and cart entries. The API calls this field `slug`. Its database assigns a separate product ID. Checkout obtains that ID by looking up the slug before submitting an order.

The sample products in the separate API seed have different slugs. To try checkout locally, create a matching product using the admin panel.

1. Start `techshop-api` and the admin panel using their own setup instructions. Allow the storefront origin, normally `http://localhost:3000`, in the API’s CORS settings.
2. Select the matching category or create it first. For the example use `mobiles`.
3. Create a product with the following values. Include a description and a valid absolute image URL. The admin panel may need you to replace an automatically generated slug.

   | Field | Example |
   | --- | --- |
   | Name | Edge 17 Fusion |
   | Slug | `edge-17-fusion` |
   | Price in toman | 28500000 |
   | Original price | 32900000 |
   | Stock | 5 |

4. Open [the local product lookup](http://localhost:4000/api/products/slug/edge-17-fusion). The response should contain `data.id`, `data.slug`, `data.price` and `data.stock`.
5. Add that same product in the storefront. Sign in, select an address and review the current price. Confirm only against a test database when testing. The API creates an order and deducts stock.

Repeat the mapping for every item you sell. Keep catalog and API prices aligned. The API decides the final stock and price. An unmatched slug or insufficient stock prevents the order and leaves the cart intact. For a hosted storefront, use the deployed API base URL in place of localhost.

## Add a storefront product

1. Place a WebP file under the appropriate `public/` subdirectory. File names, casing and spaces must match exactly.
2. Copy an entry from the same category in [products.ts](../src/data/products.ts). Each [product](../src/types/index.ts) inherits common fields such as descriptions and specs from its category. Choose a unique, stable lowercase ID with hyphens.
3. Set integer prices in toman. A larger `originalPrice` displays a discount. `inStock` controls the add button. Ratings use a 0–5 scale and the popular sort uses `reviewCount`.
4. Add any available specifications, then run `npm run build` and `npm test`. The new URL will be `/products/<id>/`.
5. Complete the checkout setup above for the same slug.

Changing a name preserves links when the ID stays the same. Renaming or deleting an ID breaks old links and can leave stale saved carts. A rebuild is required after catalog changes.
