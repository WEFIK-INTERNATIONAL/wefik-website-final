"use client";

import { usePathname } from "next/navigation";

// When the cached home page is regenerated on the server, usePathname() can
// return "/index" there while the browser returns "/". Markup that depends on
// the path then differs, and React discards the server HTML (error #418).
export const normalizePath = (path) => (path === "/index" ? "/" : path);

export function usePagePath() {
  return normalizePath(usePathname());
}
