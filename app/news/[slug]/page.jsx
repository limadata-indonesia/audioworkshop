import Link from "next/link";
import { notFound } from "next/navigation";
import { fmtDate, catLabel } from "@/lib/data";
import { getAllPosts, getPostBySlug } from "@/lib/cms/wp";
import { SetBreadcrumbLabel } from "@/components/layout/breadcrumb-context";

export async function generateStaticParams() {
  const news = await getAllPosts();
  return news.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }) {
  const article = await getPostBySlug(params.slug);
  if (!article) return { title: "News — Audio Workshop Indonesia" };
  return {
    title: `${article.title} — Audio Workshop Indonesia`,
    description: article.excerpt,
  };
}

export default async function Page({ params }) {
  const article = await getPostBySlug(params.slug);
  if (!article) notFound();

  return (
    <>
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
