"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// false in the server HTML and during hydration, true afterwards.
export const useMounted = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
