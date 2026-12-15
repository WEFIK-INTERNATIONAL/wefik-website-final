"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLoader } from "@/components/ui/LoaderProvider";
import Mark from "@/components/studio/Mark";

const COLS = 6;
const COL_MS = 700; // keep in step with --spl-col in studio.css
const STAGGER_MS = 80;
const HOLD_MS = 1450; // the mark shows this long before the panels lift

// First-visit splash, after the reference studio: the mark appears on a dark
// screen, then six panels lift away one after another. Pure CSS animation, so
// it keeps running while the page is still hydrating. Click or a key skips it.
// Phones and tablets get no splash at all (faster, and nothing to wait for).
const Preloader = ({ onComplete }) => {
  const { setIsPreloaderDone } = useLoader();
  const root = useRef(null);
  const [skipped, setSkipped] = useState(false);
  const doneRef = useRef(false);
  const started = useRef(0);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    document.body.style.overflow = "";
    setIsPreloaderDone(true);
    onComplete?.();
  };

  useEffect(() => {
    // no splash on touch or small screens: finish straight away
    const lite = window.matchMedia(
      "(max-width: 1023px), (hover: none) and (pointer: coarse)"
    ).matches;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (lite) {
      finish();
      return undefined;
    }

    document.body.style.overflow = "hidden";
    started.current = performance.now();
    const total = reduce
      ? 800
      : HOLD_MS + (COLS - 1) * STAGGER_MS + COL_MS + 200;
    const stop = setTimeout(finish, total + 1500); // safety net
    const skip = () => {
      if (reduce || performance.now() - started.current >= HOLD_MS - 50) return;
      setSkipped(true);
      setTimeout(finish, (COLS - 1) * 40 + 190 + 150);
    };
    document.addEventListener("keydown", skip, true);
    document.addEventListener("pointerdown", skip, true);
    return () => {
      clearTimeout(stop);
      document.removeEventListener("keydown", skip, true);
      document.removeEventListener("pointerdown", skip, true);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={root}
      id="preloader-container"
      aria-hidden="true"
      className={`spl${skipped ? " is-skip" : ""}`}
      onAnimationEnd={(e) => {
        // the last panel finishing its lift ends the splash
        if (
          /^spl-up/.test(e.animationName) &&
          e.target === root.current.querySelector(".spl-col:last-child")
        ) {
          finish();
        }
      }}
    >
      <div className="spl-cols">
        {Array.from({ length: COLS }, (_, i) => (
          <span key={i} className="spl-col" style={{ "--i": i }} />
        ))}
      </div>
      <div className="spl-logo">
        <Mark size={96} />
      </div>
    </div>
  );
};

export default Preloader;
