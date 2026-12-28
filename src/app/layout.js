import {
  ppNeueMontreal,
  goodMonolith,
  bigShouldersDisplay,
  pangramSans,
} from "./fonts";
import "./globals.css";
import "./studio.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { LoaderProvider } from "@/components/ui/LoaderProvider";
import { SEO, postalAddress } from "@/lib/seo";
import { SOCIALS, LINKS_HUB } from "@/lib/socials";
import { SERVICES } from "@/lib/services";
import { AnalyticsHead, AnalyticsBody } from "@/components/analytics/Analytics";
import ClickTracker from "@/components/analytics/ClickTracker";
import WebVitals from "@/components/analytics/WebVitals";

export const metadata = {
  metadataBase: new URL(SEO.domain),

  title: {
    default: `${SEO.siteName} — ${SEO.tagline}`,
    template: `%s | ${SEO.siteName}`,
  },

  description: SEO.description,
  keywords: SEO.keywords,

  authors: [{ name: SEO.founder.name, url: SEO.domain }],
  creator: SEO.siteName,
  publisher: SEO.siteName,

  openGraph: {
    type: "website",
    locale: SEO.locale,
    siteName: SEO.siteName,
    title: `${SEO.siteName} — ${SEO.tagline}`,
    description: SEO.description,
    images: [
      {
        url: SEO.ogImage.url,
        width: SEO.ogImage.width,
        height: SEO.ogImage.height,
        alt: SEO.ogImage.alt,
        type: "image/jpeg",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    site: SEO.social.twitterHandle,
    creator: SEO.social.twitterHandle,
    images: [SEO.ogImage.url],
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Search engine ownership tags. Google's is fixed; others are added by
  // setting NEXT_PUBLIC_BING_VERIFICATION / NEXT_PUBLIC_YANDEX_VERIFICATION
  // in Vercel to the code each webmaster tool gives you.
  verification: {
    google: "IQ0dlrpIwsYC2oS9vMj9HBvxvlGnL1YCRT0PiHCQ0RA",
    ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION && {
      yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
    }),
    ...(process.env.NEXT_PUBLIC_BING_VERIFICATION && {
      other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION },
    }),
  },

  // PNG icons in multiples of 48px are what Google uses for the favicon
  // next to search results; the .ico stays for older browsers.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icon-192.png",
  },

  category: "technology",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f9f9" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SEO.domain}/#organization`,
  name: SEO.siteName,
  legalName: SEO.legalName,
  alternateName: SEO.alternateNames,
  foundingLocation: { "@type": "Place", name: "Kolkata, West Bengal, India" },
  areaServed: { "@type": "Country", name: "India" },
  // WEFIK World is WEFIK's own marketplace.
  subOrganization: {
    "@type": "Organization",
    name: "WEFIK World",
    url: "https://www.wefik.world/",
  },
  url: SEO.domain,
  logo: {
    "@type": "ImageObject",
    url: `${SEO.domain}/icon-512.png`,
    width: 512,
    height: 512,
  },
  image: `${SEO.domain}/opengraph-image.jpg`,
  description: SEO.description,
  email: SEO.contact.email,
  telephone: SEO.contact.phone,
  address: SEO.offices.map(postalAddress),
  founder: {
    "@type": "Person",
    name: SEO.founder.name,
  },
  sameAs: [...SOCIALS.map((s) => s.url), LINKS_HUB.url, ...SEO.profiles],
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: SEO.contact.phone,
      contactType: "customer service",
      email: SEO.contact.email,
      areaServed: "IN",
      availableLanguage: "English",
    },
    {
      "@type": "ContactPoint",
      email: SEO.contact.careerEmail,
      contactType: "human resources",
      areaServed: "IN",
      availableLanguage: "English",
    },
  ],

  knowsAbout: SERVICES.map((svc) => svc.name),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Digital Services",
    itemListElement: SERVICES.map((svc, i) => ({
      "@type": "Offer",
      position: i + 1,
      itemOffered: {
        "@type": "Service",
        name: svc.name,
        url: `${SEO.domain}/expertise/${svc.slug}`,
        provider: { "@id": `${SEO.domain}/#organization` },
      },
    })),
  },
};

import GlobalPreloader from "@/components/ui/GlobalPreloader";

export const revalidate = 60;

export default function RootLayout({ children }) {
  return (
    <html lang={SEO.language} suppressHydrationWarning>
      <head>
        {/* Blocking script to prevent preloader flash on return visits or non-home pages */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  if (window.location.pathname !== '/' || sessionStorage.getItem('wefik-loaded')) {
                    document.documentElement.classList.add('skip-preloader');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
        {/* Without JavaScript, show animated content in its final state. */}
        <noscript>
          <style>{`.anim-el,.hero-intro,.rv{opacity:1!important;transform:none!important}#preloader-container{display:none!important}.tg-card{--p:1!important}.manifesto span{opacity:1!important}`}</style>
        </noscript>
        <link rel="preconnect" href="https://cdn.sanity.io" />
        {/* Booking embed origin, so the first "Book a call" opens faster. */}
        <link rel="preconnect" href="https://app.cal.com" />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <AnalyticsHead />
      </head>
      <body
        className={`${goodMonolith.variable} ${ppNeueMontreal.variable} ${bigShouldersDisplay.variable} ${pangramSans.variable} font-body bg-bg-primary text-text-primary antialiased transition-colors duration-300`}
      >
        <AnalyticsBody />
        <ClickTracker />
        <WebVitals />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LoaderProvider>
            <GlobalPreloader />
            {children}
          </LoaderProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
