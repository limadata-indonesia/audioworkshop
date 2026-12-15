/**
 * One-time migration: push all products in lib/products.js into WooCommerce
 * on the headless WordPress instance (see lib/woocommerce.js for how the
 * site consumes them).
 *
 * Run with:  WP_USER=... WP_APP_PASSWORD=... node scripts/migrate-to-woocommerce.mjs
 *
 * Idempotent — reruns update existing products (matched by slug) in place.
 *
 * Brands are modeled as plain WooCommerce Product Categories (no dedicated
 * brand taxonomy plugin), alongside a second category per product type
 * (subwoofer, speaker, ...). `specs` and `image` have no native WooCommerce
 * field — images stay served from this app's /public/products, not WP media
 * (see the plan doc for why) — so both travel in meta_data.
 */
import { products } from "../lib/products.js";
import { brands, productCategories } from "../lib/data.js";

const WP_URL = process.env.WP_URL || "https://audioworkshop.wasmer.app";
const USER = process.env.WP_USER;
const PASS = process.env.WP_APP_PASSWORD;

if (!USER || !PASS) {
  console.error("Set WP_USER and WP_APP_PASSWORD env vars (wp-admin > Users > Profile > Application Passwords).");
  process.exit(1);
}

const AUTH = "Basic " + Buffer.from(`${USER}:${PASS}`).toString("base64");

async function api(path, { method = "GET", body } = {}, attempt = 1) {
  const res = await fetch(`${WP_URL}/wp-json/wc/v3${path}`, {
    method,
    headers: { Authorization: AUTH, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
  if (!res.ok) {
    const detail = await res.text();
    if (attempt < 3 && (res.status === 0 || res.status >= 500)) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      return api(path, { method, body }, attempt + 1);
    }
    throw new Error(`${method} ${path} -> ${res.status}: ${detail.slice(0, 300)}`);
  }
  return res.json();
}

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---- categories: one per brand + one per product type, flat, idempotent by name ---- */

const typeLabels = productCategories.filter((c) => c.value !== "all");
const wantedCategoryNames = [...brands.map((b) => b.name), ...typeLabels.map((c) => c.label)];

const existingCats = await api(`/products/categories?per_page=100`);
const catId = Object.fromEntries(existingCats.map((c) => [c.name, c.id]));
for (const name of wantedCategoryNames) {
  if (!catId[name]) {
    const c = await api(`/products/categories`, { method: "POST", body: { name } });
    catId[name] = c.id;
    console.log(`  + category "${name}" (#${c.id})`);
  }
}

const brandCatId = Object.fromEntries(brands.map((b) => [b.slug, catId[b.name]]));
const typeCatId = Object.fromEntries(typeLabels.map((c) => [c.value, catId[c.label]]));

/* ---- push products ---- */

console.log(`Migrating ${products.length} products to ${WP_URL}`);

let created = 0, updated = 0;
for (const [i, p] of products.entries()) {
  const categories = [];
  if (p.brandSlug && brandCatId[p.brandSlug]) categories.push({ id: brandCatId[p.brandSlug] });
  if (p.category && typeCatId[p.category]) categories.push({ id: typeCatId[p.category] });

  const payload = {
    name: p.name,
    slug: p.slug,
    status: "publish",
    catalog_visibility: "visible",
    short_description: p.shortDesc || "",
    description: (p.description || []).map((para) => `<p>${esc(para)}</p>`).join("\n"),
    categories,
    meta_data: [
      { key: "_aw_specs", value: JSON.stringify(p.specs || []) },
      { key: "_aw_image", value: p.image || "" },
    ],
  };

  const found = await api(`/products?slug=${encodeURIComponent(p.slug)}&_fields=id,slug`);
  if (found.length) {
    await api(`/products/${found[0].id}`, { method: "PUT", body: payload });
    updated++;
  } else {
    await api(`/products`, { method: "POST", body: payload });
    created++;
  }
  process.stdout.write(`\r  ${i + 1}/${products.length} ${p.slug.padEnd(60).slice(0, 60)}`);
}
console.log(`\nDone: ${created} created, ${updated} updated.`);

/* ---- verify ---- */

const remote = new Set();
for (let page = 1; ; page++) {
  const batch = await api(`/products?per_page=100&page=${page}&_fields=slug`);
  batch.forEach((p) => remote.add(p.slug));
  if (batch.length < 100) break;
}
const missing = products.filter((p) => !remote.has(p.slug)).map((p) => p.slug);
if (missing.length) {
  console.error(`MISSING on WooCommerce: ${missing.join(", ")}`);
  process.exit(1);
}
console.log(`Verified: all ${products.length} slugs live on WooCommerce (${remote.size} total products).`);
