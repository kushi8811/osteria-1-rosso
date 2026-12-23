import "./globals.css";
import SiteShell from "./_components/SiteShell";
import { CONTACT_DETAILS } from "./_lib/contactDetails.mjs";

const SITE_URL = "https://www.anticaosteria1rosso.com";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Antica Osteria 1 Rosso | Tuscan Restaurant in Florence",
    template: "%s | Antica Osteria 1 Rosso",
  },
  description:
    "Discover authentic Tuscan cuisine, fresh pasta and bistecca alla fiorentina at Antica Osteria 1 Rosso in the heart of Florence. Explore the menu and reserve a table.",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Antica Osteria 1 Rosso",
    title: "Antica Osteria 1 Rosso — Firenze",
    description:
      "Traditional Tuscan cuisine and warm Florentine hospitality since 1960.",
    images: ["/osteria-images/rimage.jpg"],
    locale: "en_GB",
    alternateLocale: ["it_IT"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  const restaurant = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "Antica Osteria 1 Rosso",
    url: SITE_URL,
    image: `${SITE_URL}/osteria-images/rimage.jpg`,
    telephone: CONTACT_DETAILS.phoneDisplay,
    email: "osteriaunorosso@gmail.com",
    servesCuisine: ["Tuscan", "Italian"],
    acceptsReservations: true,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Borgo Ognissanti 1/R",
      addressLocality: "Firenze",
      postalCode: "50123",
      addressCountry: "IT",
    },
    menu: `${SITE_URL}/menu`,
    sameAs: ["https://www.instagram.com/anticaosteria1rosso/"],
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(restaurant).replace(/</g, "\\u003c"),
          }}
        />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
