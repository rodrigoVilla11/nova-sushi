import type { Metadata } from "next";
import "./globals.css";
import { BRANCHES, CONTACT } from "src/lib/config";
import Footer from "src/components/Footer";
import { getBranchHours, type BranchHours } from "src/lib/branchHours";

const SITE_URL = CONTACT.siteUrl;

export const metadata: Metadata = {
  title: "Nõva Sushi | Sushi Dog y Sushi Burger en Córdoba",
  description:
    "Sushi Dog, Sushi Burger y rolls hechos en el día. Delivery y take away en Nueva Córdoba, Centro y Alta Gracia: pedí online o por WhatsApp.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "Nõva Sushi | Sushi Dog y Sushi Burger en Córdoba",
    description:
      "Sushi Dog, Sushi Burger y rolls hechos en el día. Delivery y take away en Nueva Córdoba, Centro y Alta Gracia: pedí online o por WhatsApp.",
    type: "website",
    url: SITE_URL,
    locale: "es_AR",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Sushi Dog de Nõva Sushi, con el logo y las tres sucursales",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nõva Sushi | Sushi Dog y Sushi Burger en Córdoba",
    description:
      "Sushi Dog, Sushi Burger y rolls hechos en el día. Delivery y take away en Nueva Córdoba, Centro y Alta Gracia: pedí online o por WhatsApp.",
    images: ["/og.jpg"],
  },
  alternates: {
    canonical: SITE_URL,
  },
};

const tel = (phone: string) => `+${phone.replace(/\D/g, "")}`;
const postal = (b: (typeof BRANCHES)[number]) => ({
  "@type": "PostalAddress",
  streetAddress: b.street,
  addressLocality: b.locality,
  addressRegion: "Córdoba",
  addressCountry: "AR",
});

const jsonLdFor = (branches: BranchHours[]) => ({
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Nõva Sushi",
  url: SITE_URL,
  email: CONTACT.email,
  servesCuisine: ["Sushi", "Japonesa", "Fusión"],
  priceRange: "$$",
  image: `${SITE_URL}/og.jpg`,
  logo: `${SITE_URL}/hero/logo.png`,
  sameAs: [CONTACT.instagramUrl],
  telephone: tel(BRANCHES[0].phone),
  address: postal(BRANCHES[0]),
  hasBranch: branches.map(({ branch: b, hours, notice }) => ({
    "@type": "Restaurant",
    name: `Nõva Sushi — ${b.name}`,
    telephone: tel(b.phone),
    hasMenu: b.menuUrl,
    servesCuisine: ["Sushi"],
    address: postal(b),
    openingHoursSpecification: hours.filter((h) => h.days.length > 0).flatMap((h) =>
      h.shifts.map((s) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.days,
        opens: s.opens,
        closes: s.closes,
      }))
    ),
    // Feriado o evento cargado en Gourmetify (cerrado: 00:00 a 00:00, como pide schema.org)
    ...(notice && {
      specialOpeningHoursSpecification: (notice.isClosed ? [{ opens: "00:00", closes: "00:00" }] : notice.shifts).map((s) => ({
        "@type": "OpeningHoursSpecification",
        validFrom: notice.date,
        validThrough: notice.date,
        opens: s.opens,
        closes: s.closes,
      })),
    }),
  })),
});

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const branches = await getBranchHours();
  const jsonLd = jsonLdFor(branches);
  return (
    <html lang="es-AR">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        {children}
        <Footer branches={branches} />
      </body>
    </html>
  );
}
