import { SEO, canonical } from "@/lib/seo";
import { alternatesFor } from "@/i18n/metadata";

export const metadata = {
  title: "Our Services — Web Design, Development & More",
  description:
    "Web design and development, affordable website maintenance, cloud and server solutions, CRM, custom software, branding and digital marketing from WEFIK, Kolkata.",
  keywords: [
    "web design services India",
    "web development services Kolkata",
    "UI UX design agency India",
    "branding services Kolkata",
    "Shopify development agency India",
    "WordPress development India",
    "digital marketing Kolkata",
    "website maintenance services India",
    "cloud server setup India",
    "CRM solutions India",
    "custom software development India",
    "wefik services",
  ],
  alternates: alternatesFor("/expertise"),
  openGraph: {
    type: "website",
    url: canonical("/expertise"),
    title: `Our Services | ${SEO.siteName}`,
    description:
      "Web design & development, website maintenance, cloud & servers, CRM, custom software, branding and digital marketing: end-to-end digital solutions from WEFIK.",
    images: [
      {
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: `WEFIK Services`,
      },
    ],
  },
};

export default function ExpertiseLayout({ children }) {
  return children;
}
