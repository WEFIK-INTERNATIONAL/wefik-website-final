import Script from "next/script";

// Google Analytics 4 (loaded directly, so data flows without any GTM setup)
// and Google Tag Manager (for extra tags such as Ads conversions).
// WEFIK's IDs are the defaults; NEXT_PUBLIC_GA_ID / NEXT_PUBLIC_GTM_ID in
// Vercel override them. Do NOT also add a GA4 tag for the same ID inside
// GTM, or every visit is counted twice.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-M4HF6VGX";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || "G-PV449SMQPJ";

// IDs are inserted into inline scripts, so only accept the expected format.
const valid = (id, re) => (id && re.test(id) ? id : null);
const gtm = valid(GTM_ID, /^GTM-[A-Z0-9]+$/);
const ga = valid(GA_ID, /^G-[A-Z0-9]+$/);

export function AnalyticsHead() {
  return (
    <>
      {/* gtag first, so GA4 and GTM share one dataLayer */}
      {ga && (
        <>
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga}`}
            strategy="afterInteractive"
          />
        </>
      )}
      {gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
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
