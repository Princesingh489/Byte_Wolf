"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTestimonials } from "@/hooks/useTestimonials";

const ease = [0.22, 1, 0.36, 1] as const;
const AUTO_MS = 5500;

export default function TestimonialsSection() {
  const { data } = useTestimonials();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [stageHeight, setStageHeight] = useState<number | "auto">("auto");
  const measureRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const total = data?.length ?? 0;

  // Smoothly animate the blue band height as quote length changes
  useEffect(() => {
    const el = measureRef.current;
    if (!el || reduceMotion) {
      setStageHeight("auto");
      return;
    }
    const update = () => setStageHeight(el.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [index, data, reduceMotion]);

  useEffect(() => {
    if (total <= 1 || paused || reduceMotion) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % total);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [total, paused, reduceMotion]);

  if (!data?.length) return null;

  const safeIdx = index % data.length;
  const quote = data[safeIdx];

  function go(delta: number) {
    setDirection(delta >= 0 ? 1 : -1);
    setIndex((i) => (i + delta + total) % total);
  }

  return (
    <section
      className="testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="frame quote">
        <div className="quote-side">
          <h2 className="mono">Client feedback</h2>
          {data.length > 1 && (
            <>
              <div className="quote-links">
                <button
                  type="button"
                  className="round-link"
                  aria-label="Previous testimonial"
                  onClick={() => go(-1)}
                >
                  <ArrowLeft />
                </button>
                <button
                  type="button"
                  className="round-link"
                  aria-label="Next testimonial"
                  onClick={() => go(1)}
                >
                  <ArrowRight />
                </button>
              </div>
              <div className="quote-meta mono" aria-hidden="true">
                <span>
                  {String(safeIdx + 1).padStart(2, "0")} / {String(data.length).padStart(2, "0")}
                </span>
                <span className="quote-track">
                  {!reduceMotion && !paused && (
                    <motion.span
                      key={safeIdx}
                      className="quote-fill"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: AUTO_MS / 1000, ease: "linear" }}
                    />
                  )}
                </span>
              </div>
            </>
          )}
        </div>

        <motion.figure
          className="quote-stage"
          aria-live="polite"
          animate={reduceMotion || stageHeight === "auto" ? undefined : { height: stageHeight }}
          transition={{ duration: 0.48, ease }}
        >
          <div ref={measureRef}>
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={quote.id}
                custom={direction}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, x: direction * 28, filter: "blur(6px)" }
                }
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={
                  reduceMotion
                    ? undefined
                    : { opacity: 0, x: direction * -24, filter: "blur(6px)" }
                }
                transition={{ duration: 0.42, ease }}
              >
                <blockquote>“{quote.testimonial_text}”</blockquote>
                <figcaption>
                  {quote.name} <span>{quote.role_or_company}</span>
                </figcaption>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.figure>
      </div>
    </section>
  );
}
