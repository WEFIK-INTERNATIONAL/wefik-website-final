"use client";

import React from "react";
import { useViewTransition } from "@/hooks/useViewTransition";
import { useShell } from "@/i18n/shell";

const TransitionLink = React.forwardRef(
  (
    {
      href: rawHref,
      children,
      className,
      onClick,
      onPointerEnter,
      onFocus,
      ...props
    },
    ref
  ) => {
    const { navigateWithTransition, router } = useViewTransition();
    // On a translated page, links to translated pages stay in that language.
    const { href: localize } = useShell();
    const href = localize(rawHref);

    // Fetch the next page while the pointer is still on the link, so it is
    // ready by the time the wipe covers the screen.
    const prefetch = () => {
      if (href.startsWith("/")) router.prefetch(href);
    };

    const handleClick = (e) => {
      // let the browser handle new-tab / new-window clicks
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      if (onClick) onClick(e);
      navigateWithTransition(href);
    };

    return (
      <a
        ref={ref}
        href={href}
        onClick={handleClick}
        onPointerEnter={(e) => {
          prefetch();
          onPointerEnter?.(e);
        }}
        onFocus={(e) => {
          prefetch();
          onFocus?.(e);
        }}
        className={className}
        {...props}
      >
        {children}
      </a>
    );
  }
);

TransitionLink.displayName = "TransitionLink";

export default TransitionLink;
