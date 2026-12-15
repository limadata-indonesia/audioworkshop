// Headless-WooCommerce data layer for the product catalog.
// WooCommerce (on audioworkshop.wasmer.app) is the source of truth for
// products; this module fetches them via the public REST API and
// normalizes them to the shape the product/brand pages render.
//
// Brands are modeled as plain WooCommerce Product Categories (matched
// against lib/data.js's static `brands` list), alongside a second category
// per product type (matched against `productCategories`). `specs` has no
// native WooCommerce field, so it travels in meta_data (written by
// scripts/migrate-to-woocommerce.mjs). `image` prefers the product's real
// WooCommerce image (uploaded by scripts/upload-media.mjs); products from
// before that script ran fall back to the local /public/products path
// carried in the same meta_data (_aw_image).
import { products as staticProducts } from "../products";

const esc = (t = "") => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function normalize(p) {
  return {
    slug: p.slug,
    name: p.name,
    brandSlug: p.brandSlug || "",
    category: p.category || "",
    shortDesc: p.shortDesc || "",
    descriptionHtml: (p.description || []).map((t) => `<p>${esc(t)}</p>`).join(""),
    specs: p.specs || [],
    image: p.image || null,
  };
}

const all = staticProducts.map(normalize);

// Static catalog (restored from the 2026-06-29 WooCommerce export), so the
// site no longer depends on a live WordPress.
export async function getAllProducts() {
  return all;
}

export async function getProductBySlug(slug) {
  return all.find((p) => p.slug === slug) || null;
}
