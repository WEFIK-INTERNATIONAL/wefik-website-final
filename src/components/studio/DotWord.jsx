"use client";

import { useEffect, useRef } from "react";

const REACH = 140; // px around the pointer that gets disturbed
const SPRING = 0.07; // pull back towards home
const DAMPING = 0.78;
const SWIRL = 0.35;
const REST = "#f9f9f9";
// moved dots fade from white into brand lime the further they travel
const STOPS = [
  [249, 249, 249],
  [110, 190, 36],
  [163, 230, 53],
  [190, 242, 60],
];
const SHADES = Array.from({ length: 16 }, (_, i) => {
  const at = (i / 15) * (STOPS.length - 1);
  const n = Math.min(Math.floor(at), STOPS.length - 2);
  const mix = STOPS[n].map((v, c) => v + (STOPS[n + 1][c] - v) * (at - n));
  return `rgb(${mix.map(Math.round).join(",")})`;
});
const TAU = Math.PI * 2;

// Footer wordmark drawn as a field of dots that the pointer stirs.
export default function DotWord({ word = "wefik" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const area = canvas.closest("footer") ?? canvas;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, t: 0, active: false };
    let width = 0;
    let height = 0;
    let pitch = 7;
    let dots = [];
    let raf = 0;
    let visible = true;

    const circle = (x, y) => {
      const r = pitch * 0.45;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const groups = new Map();
      for (const d of dots) {
        const off = Math.hypot(d.dx, d.dy);
        const shade = off ? Math.min(15, Math.round((off / 36) * 15)) : -1;
        if (!groups.has(shade)) groups.set(shade, []);
        groups.get(shade).push(d);
      }
      for (const [shade, group] of groups) {
        ctx.fillStyle = shade < 0 ? REST : SHADES[shade];
        ctx.beginPath();
        for (const d of group) circle(d.x + d.dx, d.y + d.dy);
        ctx.fill();
      }
    };

    const step = () => {
      const speed = Math.min(Math.hypot(pointer.vx, pointer.vy), 40);
      let moving = false;
      for (const d of dots) {
        let ax = 0;
        let ay = 0;
        if (pointer.active) {
          const x = d.x + d.dx - pointer.x;
          const y = d.y + d.dy - pointer.y;
          const dist = Math.hypot(x, y);
          if (dist < REACH && dist > 0.1) {
            const fall = (1 - dist / REACH) ** 2;
            const push = fall * (1.6 + 0.22 * speed);
            const ux = x / dist;
            const uy = y / dist;
            const turn = pointer.vx * y - pointer.vy * x > 0 ? SWIRL : -SWIRL;
            ax = ux * push - uy * push * turn + pointer.vx * fall * 0.12;
            ay = uy * push + ux * push * turn + pointer.vy * fall * 0.12;
          }
        }
        d.sx = (d.sx + ax - SPRING * d.dx) * DAMPING;
        d.sy = (d.sy + ay - SPRING * d.dy) * DAMPING;
        d.dx += d.sx;
        d.dy += d.sy;
        if (
          Math.abs(d.dx) < 0.05 &&
          Math.abs(d.dy) < 0.05 &&
          Math.abs(d.sx) < 0.05 &&
          Math.abs(d.sy) < 0.05
        )
          d.dx = d.dy = d.sx = d.sy = 0;
        else moving = true;
      }
      pointer.vx *= 0.85;
      pointer.vy *= 0.85;
      draw();
      raf =
        visible && (moving || pointer.active) ? requestAnimationFrame(step) : 0;
    };

    // Rasterise the word once off-screen, then keep the grid points it covers.
    const build = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || height < 20) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pitch = width < 640 ? 5 : 7;

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const o = off.getContext("2d", { willReadFrequently: true });
      const family = getComputedStyle(canvas).fontFamily;
      o.font = `700 100px ${family}`;
      const m = o.measureText(word);
      const wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const tall = m.actualBoundingBoxAscent;
      // fit the width, but never taller than the space left in the footer
      const scale = Math.min(width / wide, (height - 12) / tall);
      o.font = `700 ${100 * scale}px ${family}`;
      o.fillText(
        word,
        (width - wide * scale) / 2 + m.actualBoundingBoxLeft * scale,
        height
      );
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const cols = Math.floor(width / pitch);
      const left = (width - cols * pitch) / 2 + pitch / 2;
      dots = [];
      for (let y = height - pitch / 2; y > 0; y -= pitch)
        for (let c = 0; c < cols; c++) {
          const x = left + c * pitch;
          if (data[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3] > 110)
            dots.push({ x, y, dx: 0, dy: 0, sx: 0, sy: 0 });
        }
      draw();
    };

    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const now = performance.now();
      if (pointer.active) {
        const k = 16.7 / Math.max(8, now - pointer.t);
        pointer.vx = 0.5 * pointer.vx + (x - pointer.x) * k * 0.5;
        pointer.vy = 0.5 * pointer.vy + (y - pointer.y) * k * 0.5;
      }
      Object.assign(pointer, { x, y, t: now, active: true });
      if (!raf && visible) raf = requestAnimationFrame(step);
    };
    const leave = () => {
      pointer.active = false;
      pointer.vx = pointer.vy = 0;
    };

    const ro = new ResizeObserver(build);
    ro.observe(canvas);
    const family = getComputedStyle(canvas).fontFamily;
    document.fonts?.load(`700 100px ${family}`, word).then(build);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) leave();
    });
    io.observe(canvas);
    const events = still
      ? []
      : [
          ["pointermove", move],
          ["pointerdown", move],
          ["pointerleave", leave],
          ["pointercancel", leave],
        ];
    events.forEach(([name, fn]) => area.addEventListener(name, fn));
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      events.forEach(([name, fn]) => area.removeEventListener(name, fn));
    };
  }, [word]);

  return (
    <div className="ft-word">
      <canvas
        ref={ref}
        style={{ fontFamily: "var(--font-neue)" }}
        role="img"
        aria-label="Wefik"
      />
    </div>
  );
}
