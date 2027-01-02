"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import TransitionLink from "@/components/ui/TransitionLink";
import { useT } from "@/i18n/client";

// How quickly the dot closes on the pointer: it covers about 63% of the gap in
// this many milliseconds.
const GLIDE_MS = 75;

// Numbered service list. With a mouse, a lime "View" dot is centred on the
// pointer: it pops in, glides after it and shrinks away on leave.
export default function ServiceRows({ items }) {
  const { t } = useT();
  const wrap = useRef(null);
  const dot = useRef(null);
  // Pointer in viewport coordinates, so the dot also stays put while scrolling.
  const pointer = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const last = useRef(0);

  const place = (k) => {
    const el = dot.current;
    if (!el || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    const p = pos.current;
    p.x += (pointer.current.x - r.left - p.x) * k;
    p.y += (pointer.current.y - r.top - p.y) * k;
    el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
  };

  const tick = (now) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    place(still ? 1 : 1 - Math.exp(-(now - last.current) / GLIDE_MS));
    last.current = now;
    raf.current = requestAnimationFrame(tick);
  };

  const follow = (e) => {
    if (e.pointerType !== "mouse") return;
    pointer.current = { x: e.clientX, y: e.clientY };
    if (raf.current) return;
    // Appear under the pointer instead of flying in from the last position.
    place(1);
    dot.current.classList.add("is-on");
    last.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };

  const leave = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    dot.current?.classList.remove("is-on");
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <div
      ref={wrap}
      className="svc-wrap"
      onPointerMove={follow}
      onPointerLeave={leave}
    >
      <ul className="svc">
        {items.map((s, i) => (
          <li key={s.href} className="rv">
            <TransitionLink href={s.href} onClick={leave}>
              <span className="svc-num">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="svc-title">{s.title}</span>
                <span className="svc-sub">{s.sub}</span>
              </span>
              <span className="svc-body">
                <span className="svc-text">{s.text}</span>
                <span className="tags">
                  {s.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </span>
              {/* preview card that rises from the row's lower edge */}
              <span className="svc-pv" aria-hidden="true">
                <img src={s.image} alt="" loading="lazy" />
              </span>
              <span className="svc-btn" aria-hidden="true">
                <ArrowRight size={20} />
              </span>
            </TransitionLink>
          </li>
        ))}
      </ul>
      <span ref={dot} className="svc-follow" aria-hidden="true">
        <span>{t("client.common.services.view", "View")}</span>
      </span>
    </div>
  );
}
