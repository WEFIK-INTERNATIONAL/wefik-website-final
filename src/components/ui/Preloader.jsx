"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { useLoader } from "@/components/ui/LoaderProvider";
import Mark from "@/components/studio/Mark";

// First-visit splash: the mark on ink, then the panel lifts off the page.
const Preloader = ({ onComplete }) => {
  const { setIsPreloaderDone } = useLoader();
  const ref = useRef(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useGSAP(
    () => {
      const done = () => {
        document.body.style.overflow = "";
        setIsPreloaderDone(true);
        onComplete?.();
      };
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reduce) return void done();

      gsap
        .timeline({ onComplete: done })
        .fromTo(
          ".spl-mark",
          { scale: 0.6, opacity: 0, rotate: -12 },
          {
            scale: 1,
            opacity: 1,
            rotate: 0,
            duration: 0.6,
            ease: "back.out(1.6)",
          }
        )
        .to(".spl-mark", { opacity: 0, y: -24, duration: 0.3 }, "+=0.5")
        .to(ref.current, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.7,
          ease: "expo.inOut",
        });
    },
    { scope: ref }
  );

  return (
    <div
      ref={ref}
      id="preloader-container"
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        display: "grid",
        placeItems: "center",
        background: "#101010",
        clipPath: "inset(0% 0% 0% 0%)",
      }}
    >
      <Mark size={96} className="spl-mark" style={{ opacity: 0 }} />
    </div>
  );
};

export default Preloader;
