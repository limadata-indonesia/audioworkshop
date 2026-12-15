/**
 * One-time follow-up to migrate-to-wp.mjs / migrate-to-woocommerce.mjs:
 * uploads the local /public/news and /public/products image files into the
 * WordPress media library for real, and sets them as each post's featured
 * image / each product's WooCommerce image — instead of the local-path
 * reference in meta (<!--aw {...}--> / _aw_image) those scripts left behind.
 *
 * Run with:  WP_USER=... WP_APP_PASSWORD=... npx tsx scripts/upload-media.mjs
 *
 * Idempotent — reruns skip files already uploaded (matched by media title)
 * and re-check/re-set featured_media / images so it's safe to re-run after
 * a partial failure.
 */
import { readFile } from "fs/promises";
import path from "path";
import { getAllPosts } from "../lib/cms/wp.js";
import { getAllProducts } from "../lib/cms/woocommerce.js";

const WP_URL = process.env.WP_URL || "https://audioworkshop.wasmer.app";
const USER = process.env.WP_USER;
const PASS = process.env.WP_APP_PASSWORD;

if (!USER || !PASS) {
  console.error("Set WP_USER and WP_APP_PASSWORD env vars.");
  process.exit(1);
}

const AUTH = "Basic " + Buffer.from(`${USER}:${PASS}`).toString("base64");
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };

async function api(base, path_, { method = "GET", body, binary, headers = {} } = {}, attempt = 1) {
  const res = await fetch(`${WP_URL}${base}${path_}`, {
    method,
    headers: { Authorization: AUTH, ...(binary ? {} : { "Content-Type": "application/json" }), ...headers },
    body: binary ? body : body ? JSON.stringify(body) : undefined,
  }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
  if (!res.ok) {
    const detail = await res.text();
    if (attempt < 3 && (res.status === 0 || res.status >= 500)) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      return api(base, path_, { method, body, binary, headers }, attempt + 1);
    }
    throw new Error(`${method} ${path_} -> ${res.status}: ${detail.slice(0, 300)}`);
  }
  return res.json();
}
const wp = (p, opts) => api("/wp-json/wp/v2", p, opts);
const wc = (p, opts) => api("/wp-json/wc/v3", p, opts);

/* ---- media upload, idempotent by title (= relative /public path) ---- */

console.log("Indexing existing media...");
const existingMedia = new Map(); // title -> {id, source_url}
for (let page = 1; ; page++) {
  const batch = await wp(`/media?per_page=100&page=${page}&_fields=id,title,source_url`).catch((e) => {
    if (String(e).includes("rest_post_invalid_page_number")) return [];
    throw e;
  });
  batch.forEach((m) => existingMedia.set(m.title?.rendered, { id: m.id, source_url: m.source_url }));
  if (batch.length < 100) break;
}
console.log(`  ${existingMedia.size} media items already present.`);

async function ensureMedia(relPath) {
  if (existingMedia.has(relPath)) return existingMedia.get(relPath);
  const filePath = path.join(PUBLIC_DIR, relPath);
  const buf = await readFile(filePath);
  const ext = path.extname(relPath).toLowerCase();
  const filename = path.basename(relPath);
  const media = await wp(`/media`, {
    method: "POST",
    binary: true,
    body: buf,
    headers: {
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Type": MIME[ext] || "application/octet-stream",
    },
  });
  await wp(`/media/${media.id}`, { method: "POST", body: { title: relPath } });
  const entry = { id: media.id, source_url: media.source_url };
  existingMedia.set(relPath, entry);
  return entry;
}

/* ---- posts: set featured_media ---- */

const posts = await getAllPosts();
console.log(`\nUploading images for ${posts.length} posts...`);
let postsDone = 0;
for (const [i, post] of posts.entries()) {
  if (!post.image) continue;
  const relPath = post.image.replace(/^\//, "");
  try {
    const media = await ensureMedia(relPath);
    const found = await wp(`/posts?slug=${encodeURIComponent(post.slug)}&status=any&_fields=id,featured_media`);
    if (found.length && found[0].featured_media !== media.id) {
      await wp(`/posts/${found[0].id}`, { method: "POST", body: { featured_media: media.id } });
    }
    postsDone++;
  } catch (e) {
    console.error(`\n  FAILED ${post.slug}: ${e.message}`);
  }
  process.stdout.write(`\r  ${i + 1}/${posts.length} posts (${postsDone} set)`);
}
console.log("");

/* ---- products: set images ---- */

const products = await getAllProducts();
console.log(`\nUploading images for ${products.length} products...`);
let productsDone = 0;
for (const [i, prod] of products.entries()) {
  if (!prod.image) continue;
  const relPath = prod.image.replace(/^\//, "");
  try {
    const media = await ensureMedia(relPath);
    const found = await wc(`/products?slug=${encodeURIComponent(prod.slug)}&_fields=id,images`);
    if (found.length && found[0].images?.[0]?.id !== media.id) {
      await wc(`/products/${found[0].id}`, { method: "PUT", body: { images: [{ id: media.id }] } });
    }
    productsDone++;
  } catch (e) {
    console.error(`\n  FAILED ${prod.slug}: ${e.message}`);
  }
  process.stdout.write(`\r  ${i + 1}/${products.length} products (${productsDone} set)`);
}
console.log(`\nDone: ${postsDone}/${posts.length} posts, ${productsDone}/${products.length} products got real media.`);
