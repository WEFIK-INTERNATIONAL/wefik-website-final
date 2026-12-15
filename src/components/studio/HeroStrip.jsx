"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

const GAP = 11;
const SPEED = 36; // px per second
const MIN = 0.625; // edge card height as a share of the centre card (230/368)

// Endless image row whose cards are tallest at the centre of the viewport.
export default function HeroStrip({ images }) {
  const ref = useRef(null);

  useEffect(() => {
    const box = ref.current;
    const cards = [...box.children];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let offset = 0;
    let last = performance.now();

    const layout = () => {
      const width = box.clientWidth;
      const w = Math.round(box.clientHeight * 0.71);
      const step = w + GAP;
      const total = step * cards.length;
      cards.forEach((card, i) => {
        const x = ((((i * step - offset) % total) + total) % total) - step;
        const d = Math.min(1, Math.abs(x + w / 2 - width / 2) / (width / 2));
        const inset = ((1 - (1 - (1 - MIN) * d)) / 2) * 100;
        card.style.width = `${w}px`;
        card.style.transform = `translateX(${x}px)`;
        card.style.clipPath = `inset(${inset}% 0)`;
      });
    };

    const tick = (now) => {
      offset += (Math.min(now - last, 50) / 1000) * SPEED;
      last = now;
      layout();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !still) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // Enough copies to cover a wide screen twice over.
  const row = [...images, ...images].slice(0, Math.max(10, images.length));
  return (
    <div className="hero-strip" ref={ref} aria-hidden="true">
      {row.map((src, i) => (
        <div className="hero-card" key={`${src}-${i}`}>
          <Image
            src={src}
            alt=""
            fill
            sizes="260px"
            priority={i < 5}
            unoptimized={src.startsWith("http")}
          />
        </div>
      ))}
    </div>
  );
}
