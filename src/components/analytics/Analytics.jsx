import Script from "next/script";

// Google Tag Manager and Google Analytics 4. Each loads only when its ID is
// set in the environment (Vercel → Settings → Environment Variables):
//   NEXT_PUBLIC_GTM_ID  e.g. GTM-XXXXXXX
//   NEXT_PUBLIC_GA_ID   e.g. G-XXXXXXXXXX  (skip if GA4 is set up inside GTM)
// WEFIK's container; NEXT_PUBLIC_GTM_ID overrides it if set.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-KKZJS34N";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim();

// IDs are inserted into inline scripts, so only accept the expected format.
const valid = (id, re) => (id && re.test(id) ? id : null);
const gtm = valid(GTM_ID, /^GTM-[A-Z0-9]+$/);
const ga = valid(GA_ID, /^G-[A-Z0-9]+$/);

export function AnalyticsHead() {
  return (
    <>
      {gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      )}
      {ga && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga}`}
            strategy="afterInteractive"
          />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
    </>
  );
}

// GTM's fallback for visitors with JavaScript disabled; goes first in <body>.
export function AnalyticsBody() {
  if (!gtm) return null;
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${gtm}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}
