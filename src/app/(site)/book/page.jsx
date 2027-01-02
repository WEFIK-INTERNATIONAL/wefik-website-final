import BookingFlow from "@/components/booking/BookingFlow";
import { SEO, canonical } from "@/lib/seo";

export const metadata = {
  title: "Book a Free Call",
  description:
    "Book a free 30-minute call with WEFIK on Google Meet, Zoom, phone, WhatsApp or Telegram. Pick a time that suits you; confirmation is instant.",
  alternates: { canonical: canonical("/book") },
  openGraph: {
    url: canonical("/book"),
    title: `Book a free call | ${SEO.siteName}`,
  },
};

export default function BookPage() {
  return (
    <main
      id="main"
      className="wrap"
      style={{ paddingTop: 140, paddingBottom: 96 }}
    >
      <div className="bg-bg-primary mx-auto max-w-[900px] overflow-hidden rounded-[28px] border border-[var(--line)]">
        <BookingFlow />
      </div>
    </main>
  );
}
