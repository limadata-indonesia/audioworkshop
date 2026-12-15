"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBreadcrumbLabel } from "./breadcrumb-context";
import JsonLd from "../seo/JsonLd";
import { abs } from "../../lib/seo";

const LABELS = {
  products: "Products",
  brands: "Our Brands",
  news: "News",
  about: "About Us",
  contact: "Contact",
  dealers: "Find a Dealer",
  installation: "Project Car Installation",
  training: "Training Center",
  "car-audio-association": "Car Audio Association",
  portfolio: "Portfolio",
  "quality-policy": "Quality Policy",
  "why-choose-aws": "Why Choose Us",
  "retail-shop": "Retail Shop",
  magazine: "Magazine",
  "z3ro-solutions": "Z3RO Solutions",
};
const prettify = (s) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function Breadcrumbs() {
  const path = usePathname();
  const dynamicLabel = useBreadcrumbLabel();
  if (!path || path === "/") return null;

  const segs = path.split("/").filter(Boolean);
  const crumbs = [{ href: "/", label: "Home" }];
  let acc = "";
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    acc += "/" + seg;
    if (seg === "category") continue; // structural segment, not shown
    const isLast = i === segs.length - 1;
    let label = LABELS[seg] || prettify(seg);
    // Dynamic routes (product/brand/news article/news category) publish
    // their real title via SetBreadcrumbLabel — see lib/breadcrumb-context.
    if (isLast && dynamicLabel) label = dynamicLabel;
    crumbs.push({ href: acc, label });
  }

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: abs(c.href) })),
  };

  return (
    <div className="pt-16 border-b border-white/5" style={{ background: "#0A0A0C" }}>
      <JsonLd data={breadcrumbLd} />
      <nav aria-label="Breadcrumb" className="no-scrollbar max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 text-xs overflow-x-auto">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <span key={c.href} className="flex items-center gap-2 whitespace-nowrap">
              {i > 0 && <span className="text-[#3A3A46]" aria-hidden="true">/</span>}
              {last ? (
                <span className="text-[#C9A84C] font-semibold truncate max-w-[260px]">{c.label}</span>
              ) : (
                <Link href={c.href} className="text-[#8A8A96] hover:text-[#F0F0F2] transition-colors">{c.label}</Link>
              )}
            </span>
          );
        })}
      </nav>
    </div>
  );
}
