import type { Metadata } from "next";
import "./globals.css";
import { BRANCHES, CONTACT } from "src/lib/config";
import Footer from "src/components/Footer";

const SITE_URL = CONTACT.siteUrl;

export const metadata: Metadata = {
  title: "NÕVA SUSHI | El mejor Sushi de Córdoba",
  description:
    "Sushidog, sushi burgers y rolls artesanales en Córdoba. Pedí online o visitanos en cualquiera de nuestros 3 locales.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "NÕVA SUSHI | El mejor Sushi de Córdoba",
    description:
      "Sushidog, sushi burgers y rolls artesanales en Córdoba. Pedí online o visitanos en cualquiera de nuestros 3 locales.",
    type: "website",
    url: SITE_URL,
    locale: "es_AR",
    images: [
      {
        url: "/hero/logo.png",
        width: 300,
        height: 200,
        alt: "Nõva Sushi",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "NÕVA SUSHI | Sushi en Córdoba",
    description:
      "Sushidog, sushi burgers y rolls artesanales en Córdoba. Pedí online o visitanos en cualquiera de nuestros 3 locales.",
    images: ["/hero/logo.png"],
  },
  alternates: {
    canonical: SITE_URL,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Nõva Sushi",
  url: SITE_URL,
  email: CONTACT.email,
  servesCuisine: ["Sushi", "Japonesa", "Fusión"],
  priceRange: "$$",
  image: `${SITE_URL}/hero/logo.png`,
  hasBranch: BRANCHES.map((b) => ({
    "@type": "Restaurant",
    name: `Nõva Sushi — ${b.name}`,
    telephone: b.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.street,
      addressLocality: b.locality,
      addressRegion: "Córdoba",
      addressCountry: "AR",
    },
    openingHoursSpecification: b.hours.filter((h) => h.days.length > 0).flatMap((h) =>
      h.shifts.map((s) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.days,
        opens: s.opens,
        closes: s.closes,
      }))
    ),
  })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {children}
        <Footer />
      </body>
    </html>
  );
}
