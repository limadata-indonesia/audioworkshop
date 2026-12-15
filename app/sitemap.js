import { SITE_URL } from "@/lib/seo";
import { brands } from "@/lib/data";
import { getAllProducts } from "@/lib/cms/woocommerce";
import { getAllPosts, getCategoryNames } from "@/lib/cms/wp";

const catSlug = (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const STATIC = ["", "about", "brands", "products", "news", "dealers", "contact", "installation", "training", "car-audio-association", "portfolio", "retail-shop", "magazine", "quality-policy", "why-choose-aws", "z3ro-solutions"];

export default async function sitemap() {
  const [products, posts, cats] = await Promise.all([getAllProducts(), getAllPosts(), getCategoryNames()]);
  const now = new Date();
  const url = (p) => `${SITE_URL}${p}`;
  return [
    ...STATIC.map((p) => ({ url: url(`/${p}`.replace(/\/$/, "") || "/"), lastModified: now, changeFrequency: p === "" || p === "news" ? "weekly" : "monthly", priority: p === "" ? 1 : 0.8 })),
    ...brands.map((b) => ({ url: url(`/brands/${b.slug}`), lastModified: now, changeFrequency: "monthly", priority: 0.8 })),
    ...products.map((p) => ({ url: url(`/products/${p.slug}`), lastModified: now, changeFrequency: "monthly", priority: 0.7 })),
    ...cats.map((c) => ({ url: url(`/news/category/${catSlug(c)}`), lastModified: now, changeFrequency: "weekly", priority: 0.5 })),
    ...posts.map((n) => ({ url: url(`/news/${n.slug}`), lastModified: new Date(n.date), changeFrequency: "yearly", priority: 0.6 })),
  ];
}
