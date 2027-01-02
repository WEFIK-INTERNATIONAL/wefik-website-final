"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useLenis } from "lenis/react";
import BookingFlow from "./BookingFlow";
import { useT } from "@/i18n/client";
import { makeT } from "@/i18n/t";
import bn from "@/i18n/booking/bn.json";
import zh from "@/i18n/booking/zh.json";
import hi from "@/i18n/booking/hi.json";
import ar from "@/i18n/booking/ar.json";
import es from "@/i18n/booking/es.json";

const STRINGS = { bn, zh, hi, ar, es };

export default function BookingModal({ onClose }) {
  const { lang } = useT();
  const t = makeT(STRINGS[lang] || null);
  const lenis = useLenis();
  const box = useRef(null);

  useEffect(() => {
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.activeElement;
    box.current?.focus();
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [lenis, onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] grid place-items-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      data-lenis-prevent
    >
      <div
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t("client.booking.title", "Book a free call")}
        dir={lang === "ar" ? "rtl" : undefined}
        className="bg-bg-primary text-text-primary relative w-full max-w-[900px] overflow-hidden rounded-[28px] border border-[var(--line)] shadow-2xl outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("client.booking.close", "Close")}
          className="text-text-muted hover:text-text-primary absolute end-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full"
        >
          <X size={18} />
        </button>
        <BookingFlow />
      </div>
    </div>,
    document.body
  );
}
