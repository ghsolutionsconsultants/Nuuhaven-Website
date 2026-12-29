"use client";

import { useEffect } from "react";

/**
 * Liquid glass and water, site-wide.
 * - SVG filters: #nuu-liquid (glass refraction for backdrop-filter, Chromium),
 *   #nuu-water (the logo's moving reflection) and #nuu-wobble (page ripple).
 * - Pressing a button or link drops a ripple at that point and makes the page
 *   undulate briefly, like water, then settle.
 * Respects prefers-reduced-motion: glass stays, motion goes.
 */
export default function LiquidFX() {
  useEffect(() => {
    const root = document.documentElement;
    const ua = navigator.userAgent;
    // url() inside backdrop-filter (true refraction) only renders in Chromium.
    if (/Chrome\//.test(ua) && !/Firefox\//.test(ua)) root.dataset.refract = "1";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const coarse = matchMedia("(pointer: coarse)").matches || innerWidth < 768;
    const disp = document.getElementById("nuu-wobble-disp");
    const turb = document.getElementById("nuu-wobble-turb");
    let raf = 0;
    let target: HTMLElement | null = null;

    const wobble = (strength: number) => {
      target = document.querySelector("main");
      if (!target) return;
      // Phones and tablets: a transform sway (the SVG page filter is too heavy for mobile GPUs).
      if (coarse || !disp || !turb) {
        target.classList.remove("water-sway");
        void target.offsetWidth;
        target.classList.add("water-sway");
        const t = target;
        window.setTimeout(() => t.classList.remove("water-sway"), 950);
        return;
      }
      cancelAnimationFrame(raf);
      target.style.filter = "url(#nuu-wobble)";
      turb.setAttribute("seed", String(Math.floor(Math.random() * 90) + 1));
      const t0 = performance.now(), dur = 950;
      const step = (t: number) => {
        const k = (t - t0) / dur;
        if (k >= 1) {
          disp.setAttribute("scale", "0");
          if (target) target.style.filter = "";
          return;
        }
        // A damped oscillation: a quick swell, a couple of smaller waves, calm.
        const s = strength * Math.sin(k * Math.PI * 3.2) * Math.pow(1 - k, 2.2);
        disp.setAttribute("scale", s.toFixed(2));
        turb.setAttribute("baseFrequency", `${(0.004 + k * 0.006).toFixed(4)} ${(0.012 + k * 0.01).toFixed(4)}`);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const ripple = (x: number, y: number) => {
      const r = document.createElement("span");
      r.className = "water-ripple";
      r.style.left = `${x}px`;
      r.style.top = `${y}px`;
      r.innerHTML = "<i></i><i></i><i></i>";
      document.body.appendChild(r);
      window.setTimeout(() => r.remove(), 1300);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const el = (e.target as Element | null)?.closest("a, button, [role='button'], summary, label[for]");
      if (!el || el.closest("[data-no-water]")) return;
      ripple(e.clientX, e.clientY);
      wobble(innerWidth < 768 ? 9 : 18);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    const onChange = () => { if (reduce.matches) document.removeEventListener("pointerdown", onDown); };
    reduce.addEventListener("change", onChange);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      reduce.removeEventListener("change", onChange);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} focusable="false">
      <defs>
        {/* Glass: a slow, soft displacement so what sits behind the glass bends at the edges. */}
        <filter id="nuu-liquid" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="22" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Water reflection: gentle horizontal ripples that keep moving. */}
        <filter id="nuu-water" x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="2" seed="3" result="w">
            <animate attributeName="baseFrequency" dur="9s" values="0.012 0.09;0.016 0.12;0.012 0.09" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="w" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Page ripple on click: scale is animated from script. */}
        <filter id="nuu-wobble" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence id="nuu-wobble-turb" type="fractalNoise" baseFrequency="0.004 0.012" numOctaves="2" seed="11" result="t" />
          <feDisplacementMap id="nuu-wobble-disp" in="SourceGraphic" in2="t" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
