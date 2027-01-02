"use client";

import { createContext, useContext, useMemo } from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_LANG, langFromPath, localizeHref } from "./config";
import { makeT } from "./t";

const LangContext = createContext({ lang: DEFAULT_LANG, dict: null });

/** Wraps a translated page; carries only the strings its client parts use. */
export function LangProvider({ lang, dict, children }) {
  const value = useMemo(() => ({ lang, dict }), [lang, dict]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

/** Client components: const { t, lang, href } = useT(). */
export function useT() {
  const { lang, dict } = useContext(LangContext);
  const pathname = usePathname();
  const current = lang !== DEFAULT_LANG ? lang : langFromPath(pathname || "/");
  return useMemo(
    () => ({
      lang: current,
      t: makeT(current === lang ? dict : null),
      href: (h) => localizeHref(h, current),
    }),
    [current, lang, dict]
  );
}
