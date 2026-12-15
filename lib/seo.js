// Single source of truth for SEO / structured-data facts. Keep in sync with
// the contact page and footer.
export const SITE_URL = "https://www.audioworkshop.co.id";
export const SITE_NAME = "Audio Workshop Indonesia";
export const DEFAULT_DESCRIPTION =
  "Authorized distributor of premium car audio in Indonesia: Focal, Alpine, Audison, Hertz and more. Products, installation, training and dealer network.";

export const BUSINESS = {
  name: SITE_NAME,
  legalAlias: "Audioworkshop",
  telephone: "+62-21-65309074",
  email: "info@audioworkshop.co.id",
  whatsapp: "https://wa.me/6287781955523",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Jalan Metro Indah Raya Blok A3 No. 12a-14, Perumahan Metro Sunter, Papanggo",
    addressLocality: "Tanjung Priok, Jakarta Utara",
    addressRegion: "DKI Jakarta",
    postalCode: "14340",
    addressCountry: "ID",
  },
  sameAs: [
    "https://instagram.com/audioworkshop.id",
    "https://facebook.com/audioworkshop",
    "https://youtube.com/@audioworkshop",
    "https://www.tiktok.com/@audioworkshop",
  ],
};

export const abs = (path = "/") => new URL(path, SITE_URL).toString();

export const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: BUSINESS.legalAlias,
  url: SITE_URL,
  logo: abs("/logo.png"),
  description: DEFAULT_DESCRIPTION,
  telephone: BUSINESS.telephone,
  email: BUSINESS.email,
  address: BUSINESS.address,
  areaServed: { "@type": "Country", name: "Indonesia" },
  contactPoint: [
    { "@type": "ContactPoint", contactType: "sales", telephone: BUSINESS.telephone, email: BUSINESS.email, areaServed: "ID", availableLanguage: ["id", "en"] },
  ],
  sameAs: BUSINESS.sameAs,
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_NAME,
  inLanguage: "id-ID",
  publisher: { "@id": `${SITE_URL}/#organization` },
};
