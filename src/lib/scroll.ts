import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;
let cancelActiveScroll: (() => void) | null = null;
let focusTimer: number | null = null;

export function setLenisInstance(instance: Lenis | null) {
  lenisInstance = instance;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function getHeaderOffset() {
  return 0;
}

export function smoothScrollTo(targetId: string, updateHash = true) {
  if (typeof window === "undefined") return false;

  const isTop = !targetId || targetId === "top";
  const target = isTop ? document.body : document.getElementById(targetId);
  if (!target) return false;

  cancelActiveScroll?.();

  if (updateHash) {
    const nextUrl = isTop ? window.location.pathname : `${window.location.pathname}#${targetId}`;
    window.history.replaceState(null, "", nextUrl);
  }

  const triggerArrival = () => {
    if (isTop) return;
    if (focusTimer) window.clearTimeout(focusTimer);
    document.querySelectorAll("[data-section-focus]").forEach((el) => el.removeAttribute("data-section-focus"));
    target.setAttribute("data-section-focus", "true");
    focusTimer = window.setTimeout(() => {
      target.removeAttribute("data-section-focus");
      focusTimer = null;
    }, 950);
  };

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headerOffset = isTop ? 0 : getHeaderOffset();

  // Drive anchor jumps directly through Lenis when active (silky 144Hz inertia)
  if (lenisInstance && !prefersReduced) {
    triggerArrival();
    lenisInstance.scrollTo(isTop ? 0 : target, {
      offset: -headerOffset,
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    return true;
  }

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const targetY = isTop
    ? 0
    : Math.max(0, Math.min(maxScroll, target.getBoundingClientRect().top + window.scrollY - headerOffset));

  if (prefersReduced || Math.abs(targetY - window.scrollY) < 4) {
    window.scrollTo({ top: targetY, behavior: "auto" });
    triggerArrival();
    return true;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;
  const duration = Math.min(920, Math.max(480, Math.abs(distance) * 0.42));
  const startTime = performance.now();
  let frame = 0;
  let stopped = false;

  const cleanup = () => {
    stopped = true;
    cancelAnimationFrame(frame);
    window.removeEventListener("wheel", cleanup);
    window.removeEventListener("touchstart", cleanup);
    if (cancelActiveScroll === cleanup) cancelActiveScroll = null;
  };

  cancelActiveScroll = cleanup;
  window.addEventListener("wheel", cleanup, { passive: true, once: true });
  window.addEventListener("touchstart", cleanup, { passive: true, once: true });
  triggerArrival();

  const step = (now: number) => {
    if (stopped) return;
    const progress = Math.min(1, (now - startTime) / duration);
    window.scrollTo({ top: startY + distance * easeInOutCubic(progress), behavior: "instant" as ScrollBehavior });
    if (progress < 1) frame = requestAnimationFrame(step);
    else cleanup();
  };

  frame = requestAnimationFrame(step);
  return true;
}
