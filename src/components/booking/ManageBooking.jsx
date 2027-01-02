"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import BookingFlow from "./BookingFlow";
import TransitionLink from "@/components/ui/TransitionLink";

// Reads the secret from the #fragment (never sent to servers or analytics),
// then clears it from the address bar.
export default function ManageBooking() {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    const token =
      new URLSearchParams(window.location.hash.slice(1)).get("token") || "";
    if (token) history.replaceState(null, "", window.location.pathname);
    const request = token
      ? fetch("/api/booking/manage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, action: "view" }),
        })
      : Promise.resolve(null);
    request
      .then((r) => (r?.ok ? r.json() : null))
      .then((d) =>
        setState(d?.booking ? { token, booking: d.booking } : { missing: true })
      )
      .catch(() => setState({ missing: true }));
  }, []);

  if (state.loading)
    return (
      <div className="grid min-h-[320px] place-items-center">
        <Loader2 className="text-accent animate-spin" />
      </div>
    );
  if (state.booking?.status === "confirmed")
    return (
      <BookingFlow manage={{ token: state.token, booking: state.booking }} />
    );
  return (
    <div className="p-10 text-center">
      <h1 className="text-text-primary text-2xl font-semibold">
        {state.booking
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
  );
}
