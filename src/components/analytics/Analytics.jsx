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

// gtag() and the GA4 config are queued straight away (nothing is lost), but
// the two Google scripts (~360 KB) load on the visitor's first interaction,
// or once the page has loaded and the browser is idle (max 3 s), so they
// don't compete with the first paint and hydration.
function loaderScript() {
  const parts = [
    "window.dataLayer=window.dataLayer||[];",
    "function gtag(){dataLayer.push(arguments);}window.gtag=gtag;",
  ];
  if (ga) parts.push(`gtag('js',new Date());gtag('config','${ga}');`);
  parts.push(`(function(){var done=false;function add(src){var s=document.createElement('script');s.async=true;s.src=src;document.head.appendChild(s);}
function load(){if(done)return;done=true;
${ga ? `add('https://www.googletagmanager.com/gtag/js?id=${ga}');` : ""}
${gtm ? `dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});add('https://www.googletagmanager.com/gtm.js?id=${gtm}');` : ""}
['pointerdown','keydown','scroll','touchstart'].forEach(function(e){removeEventListener(e,load,true);});}
['pointerdown','keydown','scroll','touchstart'].forEach(function(e){addEventListener(e,load,{capture:true,passive:true,once:true});});
function idle(){if('requestIdleCallback' in window)requestIdleCallback(load,{timeout:3000});else setTimeout(load,1500);}
if(document.readyState==='complete')idle();else addEventListener('load',idle,{once:true});})();`);
  return parts.join("");
}

export function AnalyticsHead() {
  if (!ga && !gtm) return null;
  return (
    <Script id="google-tags" strategy="afterInteractive">
      {loaderScript()}
    </Script>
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
