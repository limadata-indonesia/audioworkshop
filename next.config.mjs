/** @type {import('next').NextConfig} */
// 301-style (permanent) redirects from the retired WordPress/WooCommerce URL
// structure: posts lived at /<category>/<slug>, products at /product/<slug>.
const OLD_POST_CATEGORIES = "alpine|focal|hertz|audison|dominations|press-release|audio|portofolio|promo|vibrolfiltr|z3ro|tweeter|uncategorized|audio-technica";

const nextConfig = {
  async redirects() {
    return [
      { source: "/product/:slug", destination: "/products/:slug", permanent: true },
      { source: "/product-category/:path*", destination: "/products", permanent: true },
      { source: "/product-tag/:path*", destination: "/products", permanent: true },
      { source: "/shop", destination: "/products", permanent: true },
      { source: "/shop/:path*", destination: "/products", permanent: true },
      { source: "/store", destination: "/products", permanent: true },
      { source: "/cart", destination: "/products", permanent: true },
      { source: "/checkout", destination: "/products", permanent: true },
      { source: "/my-account", destination: "/contact", permanent: true },
      { source: "/my-account/:path*", destination: "/contact", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/topics", destination: "/news", permanent: true },
      { source: "/topics/:cat", destination: "/news/category/:cat", permanent: true },
      { source: "/tag/:path*", destination: "/news", permanent: true },
      { source: "/author/:path*", destination: "/news", permanent: true },
      { source: "/sample-page", destination: "/", permanent: true },
      { source: "/wp-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/post-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/product-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/page-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: `/:cat(${OLD_POST_CATEGORIES})/:slug`, destination: "/news/:slug", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
