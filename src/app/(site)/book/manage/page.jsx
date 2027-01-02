import ManageBooking from "@/components/booking/ManageBooking";

export const metadata = {
  title: "Manage your call",
  robots: { index: false, follow: false },
};

export default function ManagePage() {
  return (
    <main
      id="main"
      className="wrap"
      style={{ paddingTop: 140, paddingBottom: 96 }}
    >
      <div className="bg-bg-primary mx-auto max-w-[900px] overflow-hidden rounded-[28px] border border-[var(--line)]">
        <ManageBooking />
      </div>
    </main>
  );
}
