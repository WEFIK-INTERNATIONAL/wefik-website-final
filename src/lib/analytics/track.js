// Record an event: sent straight to GA4 (gtag) and also pushed to the GTM
// dataLayer so GTM triggers (e.g. Ads conversions) can use it.
// Safe to call anywhere: does nothing on the server.
export function trackEvent(event, params = {}) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") window.gtag("event", event, params);
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

// Decide which tracking event, if any, a clicked link or button represents.
// Kept pure so it can be unit-tested.
export function classifyClick(
  { href = "", calLink = "", text = "" },
  productHosts = []
) {
  const label = text.trim().replace(/\s+/g, " ").slice(0, 80);
  if (calLink) return { event: "book_call_click", link_text: label };
  if (!href) return null;
  if (href.startsWith("tel:"))
    return { event: "phone_click", link_text: label };
  if (href.startsWith("mailto:"))
    return { event: "email_click", link_text: label };
  let url;
  try {
    url = new URL(href, "https://www.wefik.in");
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "");
  if (
    host === "wa.me" ||
    host === "api.whatsapp.com" ||
    host === "whatsapp.com"
  )
    return { event: "whatsapp_click", link_text: label };
  if (
    host === "cal.com" ||
    host.endsWith(".cal.com") ||
    (host === "wefik.in" && url.pathname.startsWith("/book"))
  )
    return { event: "book_call_click", link_text: label };
  if (productHosts.includes(host))
    return { event: "product_click", product_host: host, link_text: label };
  return null;
}
