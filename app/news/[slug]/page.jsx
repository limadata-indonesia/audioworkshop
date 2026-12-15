import Link from "next/link";
import { notFound } from "next/navigation";
import { fmtDate, catLabel } from "@/lib/data";
import { getAllPosts, getPostBySlug } from "@/lib/cms/wp";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL, SITE_NAME, abs } from "@/lib/seo";
import { SetBreadcrumbLabel } from "@/components/layout/breadcrumb-context";

export async function generateStaticParams() {
  const news = await getAllPosts();
  return news.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }) {
  const article = await getPostBySlug(params.slug);
  if (!article) return { title: "News" };
  const description = (article.excerpt || article.title).slice(0, 300);
  return {
    title: article.title,
    description,
    alternates: { canonical: `/news/${article.slug}` },
    twitter: { card: "summary_large_image", title: article.title, description, images: article.image ? [article.image] : undefined },
    openGraph: {
      type: "article",
      title: article.title,
      description,
      url: `/news/${article.slug}`,
      publishedTime: article.date,
      section: article.category || undefined,
      images: article.image ? [{ url: article.image }] : undefined,
    },
  };
}

export default async function Page({ params }) {
  const article = await getPostBySlug(params.slug);
  if (!article) notFound();

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt || undefined,
    datePublished: article.date,
    dateModified: article.date,
    articleSection: article.category || undefined,
    image: article.image ? [abs(article.image)] : undefined,
    inLanguage: "id-ID",
    mainEntityOfPage: abs(`/news/${article.slug}`),
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, logo: { "@type": "ImageObject", url: abs("/logo.png") } },
  };

  return (
    <>
      <JsonLd data={articleLd} />
      <section className="pt-10 max-w-3xl mx-auto px-6 pb-24">
        <SetBreadcrumbLabel label={article.title} />
        <Link href="/news" className="text-[#8A8A96] hover:text-[#C9A84C] text-sm transition-colors mb-8 inline-block">← Back to News</Link>

        <div className="flex items-center gap-3 mb-4">
          {article.category && <span className="text-[#C9A84C] text-xs font-bold tracking-wider uppercase">{catLabel(article.category)}</span>}
          {article.date && <span className="text-[#8A8A96] text-xs">{fmtDate(article.date)}</span>}
        </div>

        <h1 className="text-3xl md:text-4xl font-black text-[#F0F0F2] mb-6 leading-tight">{article.title}</h1>

        {article.image && (
          <div className="aspect-video rounded-xl overflow-hidden mb-8 bg-[#131316] border border-[#1E1E26]">
            <img src={article.image} alt={article.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="prose text-[#8A8A96] leading-relaxed space-y-4" dangerouslySetInnerHTML={{ __html: article.bodyHtml }} />
      </section>
    </>
  );
}
