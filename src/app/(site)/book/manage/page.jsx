import BookingFlow from "@/components/booking/BookingFlow";
import TransitionLink from "@/components/ui/TransitionLink";
import { findByToken, publicView } from "@/lib/booking/service";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Manage your call",
  robots: { index: false, follow: false },
};

export default async function ManagePage({ searchParams }) {
  const token = String((await searchParams)?.token || "");
  const b = await findByToken(token).catch(() => null);
  const view = b ? publicView(b) : null;
  return (
    <main
      id="main"
      className="wrap"
      style={{ paddingTop: 140, paddingBottom: 96 }}
    >
      <div className="bg-bg-primary mx-auto max-w-[900px] overflow-hidden rounded-[28px] border border-[var(--line)]">
        {view && view.status === "confirmed" ? (
          <BookingFlow manage={{ token, booking: view }} />
        ) : (
          <div className="p-10 text-center">
            <h1 className="text-text-primary text-2xl font-semibold">
              {view
                ? "This call was cancelled"
                : "We couldn't find that booking"}
            </h1>
            <p className="text-text-muted mt-3">
              You can book a new time whenever you like.
            </p>
            <TransitionLink
              href="/book"
              className="bg-accent mt-6 inline-flex rounded-full px-6 py-3 font-semibold text-[#0f1a05]"
            >
              Book a call
            </TransitionLink>
          </div>
        )}
      </div>
    </main>
  );
}
