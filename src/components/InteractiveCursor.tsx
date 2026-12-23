"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const INTERACTIVE_SELECTOR =
  'a[href], button:not(:disabled), [role="button"], [data-cursor="magnetic"]';
const TEXT_SELECTOR =
  'input, textarea, select, [contenteditable="true"]';
const DARK_SURFACE_SELECTOR =
  ".services-band, .site-footer, .testimonials, .book-call, .aw-stage, .pill, .prices article:nth-child(2), .portrait-disc, .bw-loader-simple";

export function InteractiveCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [mode, setMode] = useState<"default" | "interactive" | "glass" | "hidden">("default");

  // Core dot follows mouse instantly (zero lag)
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);

  // Tactile halo softly snaps to hovered controls (iPadOS-style blend)
  const haloX = useMotionValue(-100);
  const haloY = useMotionValue(-100);
  const haloW = useMotionValue(26);
  const haloH = useMotionValue(26);
  const haloR = useMotionValue(999);

  const springCfg = { stiffness: 460, damping: 36, mass: 0.45 };
  const sX = useSpring(haloX, springCfg);
  const sY = useSpring(haloY, springCfg);
  const sW = useSpring(haloW, springCfg);
  const sH = useSpring(haloH, springCfg);
  const sR = useSpring(haloR, springCfg);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => setEnabled(finePointer.matches && !reduced.matches);
    sync();
    finePointer.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      finePointer.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.removeAttribute("data-tactile-cursor");
      return;
    }

    document.documentElement.setAttribute("data-tactile-cursor", "true");
    let activeEl: HTMLElement | null = null;
    let lastX = -100;
    let lastY = -100;

    const updateTarget = (clientX: number, clientY: number, rawTarget: EventTarget | null) => {
      const el = rawTarget instanceof Element ? rawTarget : document.elementFromPoint(clientX, clientY);

      // Keep high contrast on light, dark, and cobalt blue sections
      setOnDark(Boolean(el?.closest(DARK_SURFACE_SELECTOR)));

      // Yield cleanly inside text fields and inside the cinema stage cursor pill
      if (el?.closest(TEXT_SELECTOR) || el?.closest(".aw-stage")) {
        activeEl = null;
        setMode("hidden");
        return;
      }

      const control = el?.closest<HTMLElement>(INTERACTIVE_SELECTOR) ?? null;
      const rect = control?.getBoundingClientRect();
      const isCompact =
        !!control &&
        !!rect &&
        rect.width <= 320 &&
        rect.height <= 96;

      if (isCompact && control && rect) {
        activeEl = control;
        const isNavLink = Boolean(control.closest(".masthead nav"));
        const style = window.getComputedStyle(control);
        const radius = parseFloat(style.borderRadius) || 12;
        const pullX = (clientX - (rect.left + rect.width / 2)) * (isNavLink ? 0.12 : 0.08);
        const pullY = (clientY - (rect.top + rect.height / 2)) * (isNavLink ? 0.14 : 0.1);

        if (isNavLink) {
          // Liquid Glass water-drop capsule sized cleanly around bare nav text
          setMode("glass");
          const w = rect.width + 32;
          const h = Math.max(36, rect.height - 0);
          haloX.set(rect.left + rect.width / 2 + pullX);
          haloY.set(rect.top + rect.height / 2 + pullY);
          haloW.set(w);
          haloH.set(h);
          haloR.set(999);
        } else {
          setMode("interactive");
          const pad = 4;
          haloX.set(rect.left + rect.width / 2 + pullX);
          haloY.set(rect.top + rect.height / 2 + pullY);
          haloW.set(rect.width + pad * 2);
          haloH.set(rect.height + pad * 2);
          haloR.set(Math.min(radius + pad, (rect.height + pad * 2) / 2));
        }
      } else if (control) {
        activeEl = control;
        setMode("default");
        haloX.set(clientX);
        haloY.set(clientY);
        haloW.set(36);
        haloH.set(36);
        haloR.set(999);
      } else {
        activeEl = null;
        setMode("default");
        haloX.set(clientX);
        haloY.set(clientY);
        haloW.set(24);
        haloH.set(24);
        haloR.set(999);
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      lastX = event.clientX;
      lastY = event.clientY;
      dotX.set(lastX);
      dotY.set(lastY);
      setVisible((prev) => (prev ? prev : true));
      updateTarget(lastX, lastY, event.target);
    };

    const onScroll = () => {
      if (lastX < 0 || lastY < 0) return;
      const el = document.elementFromPoint(lastX, lastY);
      setOnDark(Boolean(el?.closest(DARK_SURFACE_SELECTOR)));
      if (activeEl) {
        const rect = activeEl.getBoundingClientRect();
        if (rect.width <= 320 && rect.height <= 96) {
          haloX.set(rect.left + rect.width / 2);
          haloY.set(rect.top + rect.height / 2);
        }
      }
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);

    return () => {
      document.documentElement.removeAttribute("data-tactile-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
    };
  }, [enabled, dotX, dotY, haloX, haloY, haloW, haloH, haloR]);

  if (!enabled) return null;

  const hidden = !visible || mode === "hidden";

  return (
    <>
      <motion.span
        aria-hidden="true"
        className="tc-halo"
        data-mode={mode}
        data-dark={onDark}
        style={{
          x: sX,
          y: sY,
          width: sW,
          height: sH,
          borderRadius: sR,
        }}
        animate={{
          opacity: hidden ? 0 : mode === "interactive" || mode === "glass" ? 1 : 0.72,
          scale: pressed ? (mode === "interactive" || mode === "glass" ? 0.94 : 0.82) : 1,
        }}
        transition={{ duration: 0.16 }}
      />
      <motion.span
        aria-hidden="true"
        className="tc-dot"
        data-dark={onDark}
        style={{ x: dotX, y: dotY }}
        animate={{
          opacity: hidden || mode === "interactive" || mode === "glass" ? 0 : 1,
          scale: pressed ? 0.72 : 1,
        }}
        transition={{ duration: 0.14 }}
      />
    </>
  );
}
