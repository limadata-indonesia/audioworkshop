import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import Nav from "../components/layout/Nav";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import Footer from "../components/layout/Footer";
import { BreadcrumbLabelProvider } from "../components/layout/breadcrumb-context";
import JsonLd from "../components/seo/JsonLd";
import { SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION, orgJsonLd, websiteJsonLd } from "../lib/seo";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Premium Car Audio`, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: "./" },
  applicationName: SITE_NAME,
  openGraph: {
    siteName: SITE_NAME,
    locale: "id_ID",
    type: "website",
    title: `${SITE_NAME} — Premium Car Audio`,
    description: DEFAULT_DESCRIPTION,
    url: "./",
  },
  twitter: { card: "summary_large_image", title: `${SITE_NAME} — Premium Car Audio`, description: DEFAULT_DESCRIPTION },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="scroll-smooth">
      <body>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:bg-[#C9A84C] focus:text-[#0C0C0E] focus:font-bold focus:px-4 focus:py-2 focus:text-sm focus:tracking-wide">
          Skip to main content
        </a>
        <JsonLd data={[orgJsonLd, websiteJsonLd]} />
        <Nav />
        <BreadcrumbLabelProvider>
          <Breadcrumbs />
          <main id="main-content">{children}</main>
        </BreadcrumbLabelProvider>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
