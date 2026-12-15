import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import Nav from "../components/layout/Nav";
import Breadcrumbs from "../components/layout/Breadcrumbs";
import Footer from "../components/layout/Footer";
import { BreadcrumbLabelProvider } from "../components/layout/breadcrumb-context";

export const metadata = {
  title: "Audio Workshop Indonesia — Premium Car Audio",
  description:
    "Indonesia's premier authorized distributor of premium car audio systems. Focal, Alpine, Audison, Hertz and more.",
  metadataBase: new URL("https://audioworkshop.co.id"),
  openGraph: {
    title: "Audio Workshop Indonesia — Premium Car Audio",
    description: "Indonesia's premier authorized distributor of premium car audio systems. Focal, Alpine, Audison, Hertz and more.",
    url: "https://audioworkshop.co.id",
    siteName: "Audio Workshop Indonesia",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Audio Workshop Indonesia — Premium Car Audio",
    description: "Indonesia's premier authorized distributor of premium car audio systems.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="scroll-smooth">
      <body>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:bg-[#C9A84C] focus:text-[#0C0C0E] focus:font-bold focus:px-4 focus:py-2 focus:text-sm focus:tracking-wide">
          Skip to main content
        </a>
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
