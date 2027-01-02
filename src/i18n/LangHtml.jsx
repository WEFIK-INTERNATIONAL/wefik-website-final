"use client";

import { useEffect } from "react";

// Keeps <html lang/dir> and the script fonts in step with the translated
// page while it is open, and puts English back when the visitor leaves it.
export default function LangHtml({ lang, dir, vars }) {
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = dir;
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    return () => {
      root.lang = "en";
      root.dir = "ltr";
      for (const k of Object.keys(vars)) root.style.removeProperty(k);
    };
  }, [lang, dir, vars]);
  return null;
}
