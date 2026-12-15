"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

// Pulls its child towards the pointer and springs it back on leave. Mouse only,
// and off when the visitor asks for reduced motion.
export default function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef(null);

  useEffect(() => {
    const zone = ref.current;
    const target = zone?.firstElementChild;
    const allowed = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    if (!target || !allowed.matches) return;

    const move = (e) => {
      // Measured on the zone, which never moves, so the pull cannot jitter.
      const r = zone.getBoundingClientRect();
      gsap.to(target, {
        x: (e.clientX - r.left - r.width / 2) * strength,
        y: (e.clientY - r.top - r.height / 2) * strength,
        duration: 0.45,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    const leave = () =>
      gsap.to(target, {
        x: 0,
        y: 0,
        duration: 0.9,
        ease: "elastic.out(1, 0.4)",
        overwrite: "auto",
      });

    zone.addEventListener("pointermove", move);
    zone.addEventListener("pointerleave", leave);
    return () => {
      zone.removeEventListener("pointermove", move);
      zone.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(target);
    };
  }, [strength]);

  return (
    <span ref={ref} className="magnetic">
      <span>{children}</span>
    </span>
  );
}
