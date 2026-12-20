# GitHub Pages deployment

The [workflow](../.github/workflows/deploy.yml) builds on pushes to `main` or a manual run. It installs the lockfile with `npm ci`, checks the code and publishes the contents of `out/` to GitHub Pages.

## Setup

1. Choose **GitHub Actions** as the source under **Settings → Pages**.
2. Set the repository variable `NEXT_PUBLIC_API_URL` under **Settings → Secrets and variables → Actions → Variables** to the public HTTPS API base, including `/api`. The value is visible in the frontend bundle. Keep secrets out of it.
3. Allow the Pages origin in the API’s CORS configuration. For this repository the default origin is `https://mrslayer072.github.io`.
4. Follow [checkout setup](data-model.md#checkout-setup) to match the product catalogs.
5. Run the workflow and open the Pages URL from the deployment summary.

Without an API URL the client defaults to the visitor’s localhost. Authentication, contact and orders need a reachable service. Rebuild whenever the URL changes.

## Paths

The workflow takes the path prefix from the repository name. For this repository the expected site URL is `https://mrslayer072.github.io/techshop-frontend/`. A root deployment or custom domain should set `NEXT_PUBLIC_BASE_PATH` to an empty string.

Next.js prefixes routes and compiled assets. Use `withBase()` for local image paths passed to `Image`. Absolute URLs stay unchanged. Product directories use trailing slashes. The workflow adds `.nojekyll` to preserve generated files.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| All assets return 404 | Compare the site prefix with the build’s `NEXT_PUBLIC_BASE_PATH`. |
| Only some images fail | Check exact casing and spaces in `public/` and the path in the catalog. |
| Account or contact requests fail | Verify the API URL, HTTPS and allowed origin. |
| A product cannot be ordered | Check its slug and available stock in the API. |
| Navigation files return 404 on Windows | Run `npm run build` to include the Windows postbuild step. |
