/**
 * One-time migration: push all posts in lib/news.js into the headless
 * WordPress instance (see lib/wp.js for how the site consumes them).
 *
 * Run with:  WP_USER=... WP_APP_PASSWORD=... node scripts/migrate-to-wp.mjs
 *
 * Idempotent — reruns update existing posts (matched by slug) in place.
 *
 * The `image` field has no native WordPress column (images stay served from
 * this app's /public/news, not WP media), so it travels as a JSON HTML
 * comment at the top of the post content: <!--aw {...}-->.
 * Body blocks are converted to the exact HTML app/news/[slug]/page.jsx used
 * to render, classes included, so the visual output is unchanged.
 */
import { news as allNews, newsCategories } from "../lib/news.js";

// lib/news.js was auto-generated from the old WP's REST API and picked up
// its never-deleted stock "Hello world!" post along the way — that's WP
// boilerplate, not real Audioworkshop content, so it's excluded here rather
// than migrated and then immediately deleted.
const news = allNews.filter((n) => n.slug !== "hello-world");

const WP_URL = process.env.WP_URL || "https://audioworkshop.wasmer.app";
const USER = process.env.WP_USER;
const PASS = process.env.WP_APP_PASSWORD;

if (!USER || !PASS) {
  console.error("Set WP_USER and WP_APP_PASSWORD env vars (wp-admin > Users > Profile > Application Passwords).");
  process.exit(1);
}

const AUTH = "Basic " + Buffer.from(`${USER}:${PASS}`).toString("base64");

async function api(path, { method = "GET", body } = {}, attempt = 1) {
  const res = await fetch(`${WP_URL}/wp-json/wp/v2${path}`, {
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
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Matches the exact markup app/news/[slug]/page.jsx generates per block type.
function blockHtml(block) {
  if (block.type === "h") return `<h2 class="text-[#F0F0F2] text-2xl font-black mt-8 mb-3">${esc(block.text)}</h2>`;
  if (block.type === "li")
    return `<div class="flex gap-3"><span class="mt-2 w-1.5 h-1.5 rounded-full bg-[#C9A84C] flex-shrink-0"></span><p class="flex-1">${esc(block.text)}</p></div>`;
  return `<p>${esc(block.text)}</p>`;
}

function postContent(n) {
  const meta = { image: n.image || null };
  const json = JSON.stringify(meta).replace(/--/g, "\\u002d\\u002d");
  const body = (n.body || []).map(blockHtml).join("\n");
  return `<!--aw ${json}-->\n${body}`;
}

/* ---- push ---- */

console.log(`Migrating ${news.length} posts to ${WP_URL}`);

const wanted = [...new Set([...newsCategories, ...news.map((n) => n.category)])];
const existing = await api(`/categories?per_page=100`);
const catId = Object.fromEntries(existing.map((c) => [c.name, c.id]));
for (const name of wanted) {
  if (!name) continue;
  if (!catId[name]) {
    const c = await api(`/categories`, { method: "POST", body: { name } });
    catId[name] = c.id;
    console.log(`  + category "${name}" (#${c.id})`);
  }
}

const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

let created = 0, updated = 0;
for (const [i, n] of news.entries()) {
  const isoDate = (n.date || "").slice(0, 10);
  const wpDate = isoDate > yesterday ? yesterday : isoDate;
  const time = (n.date || "").slice(11, 19) || "08:00:00";
  const payload = {
    title: n.title,
    slug: n.slug,
    status: "publish",
    date: `${wpDate}T${time}`,
    excerpt: n.excerpt || "",
    content: postContent(n),
    categories: n.category && catId[n.category] ? [catId[n.category]] : [],
  };
  const found = await api(`/posts?slug=${encodeURIComponent(n.slug)}&status=any&_fields=id,slug`);
  if (found.length) {
    await api(`/posts/${found[0].id}`, { method: "POST", body: payload });
    updated++;
  } else {
    await api(`/posts`, { method: "POST", body: payload });
    created++;
  }
  process.stdout.write(`\r  ${i + 1}/${news.length} ${n.slug.padEnd(60).slice(0, 60)}`);
}
console.log(`\nDone: ${created} created, ${updated} updated.`);

const hello = await api(`/posts?slug=hello-world&status=any&_fields=id`);
if (hello.length) {
  await api(`/posts/${hello[0].id}?force=true`, { method: "DELETE" });
  console.log(`Deleted stock "hello-world" post.`);
}

const remote = new Set();
for (let page = 1; ; page++) {
  const batch = await api(`/posts?per_page=100&page=${page}&_fields=slug`);
  batch.forEach((p) => remote.add(p.slug));
  if (batch.length < 100) break;
}
const missing = news.filter((n) => !remote.has(n.slug)).map((n) => n.slug);
if (missing.length) {
  console.error(`MISSING on WP: ${missing.join(", ")}`);
  process.exit(1);
}
console.log(`Verified: all ${news.length} slugs live on WP (${remote.size} total posts).`);
