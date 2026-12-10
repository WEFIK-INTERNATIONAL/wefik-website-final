"use client";

import { useReportWebVitals } from "next/web-vitals";
import { trackEvent } from "@/lib/analytics/track";

// Real-user Core Web Vitals (LCP, INP, CLS, FCP, TTFB) sent to GA4 as
// "web_vitals" events, so field data can be compared with PageSpeed lab runs.
// CLS is scaled by 1000 because GA4 event values are integers.
export default function WebVitals() {
  useReportWebVitals((metric) => {
    trackEvent("web_vitals", {
      metric_name: metric.name,
      metric_id: metric.id,
      metric_rating: metric.rating,
      value: Math.round(
        metric.name === "CLS" ? metric.value * 1000 : metric.value
      ),
      metric_value: metric.value,
      page_path: window.location.pathname,
      non_interaction: true,
    });
  });
  return null;
}
