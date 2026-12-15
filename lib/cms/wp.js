// Static news data layer (restored from the WordPress export), so the site
// no longer depends on a live WordPress.
import { news } from "../news";

const esc = (t = "") => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function blocksToHtml(blocks = []) {
  let out = "";
  let inList = false;
  for (const b of blocks) {
    if (b.type !== "li" && inList) { out += "</ul>"; inList = false; }
    if (b.type === "li") { if (!inList) { out += "<ul>"; inList = true; } out += `<li>${esc(b.text)}</li>`; }
    else if (b.type === "h") out += `<h2>${esc(b.text)}</h2>`;
    else out += `<p>${esc(b.text)}</p>`;
  }
  return inList ? out + "</ul>" : out;
}

const posts = news
  .map((n) => ({
    slug: n.slug,
    title: n.title,
    category: n.category || "",
    date: n.date,
    image: n.image || null,
    excerpt: n.excerpt || "",
    bodyHtml: blocksToHtml(n.body),
  }))
  .sort((a, b) => (a.date < b.date ? 1 : -1));

export async function getAllPosts() {
  return posts;
}

export async function getPostBySlug(slug) {
  return posts.find((p) => p.slug === slug) || null;
}

export async function getPostsByCategory(category) {
  return posts.filter((p) => p.category === category);
}

export async function getCategoryNames() {
  return [...new Set(posts.map((p) => p.category))].filter((n) => n && n !== "Uncategorized").sort();
}
