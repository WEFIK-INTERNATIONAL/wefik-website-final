"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@gsap/react";
import { useLoader } from "@/components/ui/LoaderProvider";

const MIN_MS = 1400; // long enough to read, short enough not to annoy
const MAX_MS = 3500; // never hold a slow connection hostage

// First-visit splash: a counter that follows the page really loading, the
// glass mark turning, then the panel lifts off to reveal the site.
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
      const finish = () => {
        document.body.style.overflow = "";
        setIsPreloaderDone(true);
        onComplete?.();
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return void finish();
      }

      const num = ref.current.querySelector(".spl-num");
      const bar = ref.current.querySelector(".spl-bar i");
      const state = { p: 0 };
      const paint = () => {
        const v = Math.round(state.p * 100);
        num.textContent = String(v).padStart(3, "0");
        bar.style.transform = `scaleX(${state.p})`;
      };

      const started = performance.now();
      let leaving = false;

      const leave = () => {
        if (leaving) return;
        leaving = true;
        crawl.kill();
        gsap
          .timeline({ onComplete: finish })
          .to(state, {
            p: 1,
            duration: 0.45,
            ease: "power2.out",
            onUpdate: paint,
          })
          .to(
            ".spl-body",
            { opacity: 0, y: -30, duration: 0.4, ease: "power2.in" },
            "+=0.15"
          )
          .to(ref.current, {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 0.85,
            ease: "expo.inOut",
          });
      };

      // Creeps toward 90% so the counter never looks stuck, then the real
      // "page is ready" signal carries it to 100%.
      const crawl = gsap.to(state, {
        p: 0.9,
        duration: 3.2,
        ease: "power2.out",
        onUpdate: paint,
      });

      gsap.from(".spl-body > *", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
      });

      // Fonts are not awaited: they swap in on their own, and waiting for
      // all of them held slow connections on the splash for seconds.
      const ready =
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise((r) =>
              window.addEventListener("load", r, { once: true })
            );
      ready.then(() => {
        const wait = Math.max(0, MIN_MS - (performance.now() - started));
        gsap.delayedCall(wait / 1000, leave);
      });
      gsap.delayedCall(MAX_MS / 1000, leave);
    },
    { scope: ref }
  );

  return (
    <div ref={ref} id="preloader-container" aria-hidden="true" className="spl">
      <div className="spl-body">
        <p className="spl-top">
          <span>Wefik Studio</span>
          <span>Digital agency · Kolkata</span>
        </p>
        <div className="spl-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/wefik-glass.webp"
            alt=""
            width={160}
            height={91}
            fetchPriority="high"
          />
        </div>
        <div className="spl-foot">
          <span className="spl-num">000</span>
          <span className="spl-label">Loading experience</span>
        </div>
        <div className="spl-bar">
          <i />
        </div>
      </div>
    </div>
  );
};

export default Preloader;
