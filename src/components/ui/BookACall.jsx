"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";

// WEFIK's own booking window (replaces Cal.com). Its code loads only when a
// visitor shows intent: hovering, focusing or touching a "Book a call" button.
const BookingModal = dynamic(
  () => import("@/components/booking/BookingModal"),
  { ssr: false }
);
const warmUp = () =>
  import("@/components/booking/BookingModal").catch(() => {});

export default function BookACall({ children }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        className="cursor-pointer"
        aria-haspopup="dialog"
        data-book-call
        onPointerEnter={warmUp}
        onFocus={warmUp}
        onTouchStart={warmUp}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      {open && <BookingModal onClose={close} />}
    </>
  );
}
