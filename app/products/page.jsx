import ProductsGrid from "@/components/ProductsGrid";
import { getAllProducts } from "@/lib/cms/woocommerce";

export const metadata = {
  title: "Products",
  description:
    "Browse head units, speakers, subwoofers, amplifiers, processors and accessories from Focal, Alpine, Audison, Hertz and more.",
};

export default async function Page({ searchParams }) {
  const products = await getAllProducts();
  return (
    <>
      <section className="pt-10 pb-12 max-w-7xl mx-auto px-6">
        <p className="text-[#C9A84C] text-xs font-bold tracking-widest uppercase mb-2">Catalog</p>
        <h1 className="text-3xl md:text-4xl font-black text-[#F0F0F2] mb-4">Product Catalog</h1>
        <p className="text-[#8A8A96] text-lg max-w-2xl">
          Premium car audio products from the world's leading brands. Every product is genuine and backed by full
          manufacturer warranty.
        </p>
      </section>

      <ProductsGrid products={products} initialCategory={searchParams?.category} />
    </>
  );
}
