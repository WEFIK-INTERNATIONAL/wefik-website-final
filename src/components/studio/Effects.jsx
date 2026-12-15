"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Adds .is-in to every .rv element once it scrolls into view.
// One observer for the whole site, re-scanned when the page changes.
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    const scan = () =>
      document
        .querySelectorAll(".rv:not(.is-in)")
        .forEach((el) => io.observe(el));
    scan();
    // Streamed and lazily rendered sections arrive after this effect.
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
  return null;
}

// Types and erases a list of words. Screen readers get the first word only.
export function Typed({ words }) {
  const [state, setState] = useState({ i: 0, n: words[0].length, dir: 0 });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (words.length < 2) return;
    const full = words[state.i].length;
    const wait = state.dir === 0 ? 1800 : state.dir > 0 ? 90 : 45;
    const t = setTimeout(() => {
      setState(({ i, n, dir }) => {
        if (dir === 0) return { i, n, dir: -1 };
        if (dir < 0)
          return n > 0
            ? { i, n: n - 1, dir }
            : { i: (i + 1) % words.length, n: 0, dir: 1 };
        return n < words[i].length ? { i, n: n + 1, dir } : { i, n, dir: 0 };
      });
    }, wait);
    return () => clearTimeout(t);
  }, [state, words]);
  return (
    <>
      <span className="sr-only">{words[0]}</span>
      <span className="typed" aria-hidden="true">
        {words[state.i].slice(0, state.n)}
      </span>
    </>
  );
}
