import { SEO, canonical } from "@/lib/seo";

export const metadata = {
  title: "Our Services — Web Design, Development & More",
  description:
    "Web design, web development, UI/UX, branding, Shopify, WordPress and digital marketing services from WEFIK, a digital agency in Kolkata, India.",
  keywords: [
    "web design services India",
    "web development services Kolkata",
    "UI UX design agency India",
    "branding services Kolkata",
    "Shopify development agency India",
    "WordPress development India",
    "digital marketing Kolkata",
    "wefik services",
  ],
  alternates: { canonical: canonical("/expertise") },
  openGraph: {
    type: "website",
    url: canonical("/expertise"),
    title: `Our Services | ${SEO.siteName}`,
    description:
      "Web Design, Development, UI/UX, Branding, Shopify, WordPress & Digital Marketing — Wefik delivers end-to-end digital solutions for businesses across India.",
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
