# Scripts

One-time migration scripts, not part of the app's runtime. Kept for
historical reference and as a template if a similar migration is ever needed
again.

- **migrate-to-wp.mjs** — pushed the 192 hardcoded blog posts into headless
  WordPress. Not rerunnable: its source (`lib/news.js`) was deleted from the
  repo once the migration was verified.
- **migrate-to-woocommerce.mjs** — pushed the 197 hardcoded products into
  WooCommerce, creating brand/type categories along the way. Not rerunnable:
  its source (`lib/products.js`) was deleted the same way.
- **upload-media.mjs** — follow-up that uploads the local `/public/news` and
  `/public/products` image files into the WordPress media library for real
  and sets them as each post's featured image / each product's WooCommerce
  image. Still rerunnable (idempotent, matched by media title) since it reads
  from the live WP/WooCommerce data via `lib/cms/wp.js` and
  `lib/cms/woocommerce.js` rather than the deleted static files.

All three need `WP_USER` and `WP_APP_PASSWORD` env vars (an Application
Password from WordPress Users → Profile) and run via
`npx tsx scripts/<name>.mjs` — plain `node` fails because `lib/data.js` uses
extensionless imports that only bundlers/`tsx` resolve.
