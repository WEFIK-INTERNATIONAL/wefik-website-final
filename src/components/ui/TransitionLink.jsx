"use client";

import React from "react";
import { useViewTransition } from "@/hooks/useViewTransition";

const TransitionLink = React.forwardRef(
  (
    { href, children, className, onClick, onPointerEnter, onFocus, ...props },
    ref
  ) => {
    const { navigateWithTransition, router } = useViewTransition();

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
