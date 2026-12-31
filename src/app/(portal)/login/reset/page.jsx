import ResetClient from "./ResetClient";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Choose a new password",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function ResetPage() {
  return (
    <div className="p-4 sm:p-6 md:p-8">
      <ResetClient />
    </div>
  );
}
