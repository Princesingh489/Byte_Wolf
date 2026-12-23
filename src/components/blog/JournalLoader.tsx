"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const pressEase = [0.76, 0, 0.24, 1] as const;
const snapEase = [0.22, 1, 0.36, 1] as const;

// Plays once on first entry (or fresh reload) of /blog; never replays when going back.
let journalLoaderPlayed = false;

export function JournalLoader({ persistent = false }: { persistent?: boolean }) {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => (persistent ? true : !journalLoaderPlayed));
  const [bar, setBar] = useState(0);

  useEffect(() => {
    if (persistent) return;
    if (journalLoaderPlayed || reduceMotion) {
      journalLoaderPlayed = true;
      setVisible(false);
      return;
    }

    const duration = 920;
    const start = performance.now();
    let frame = 0;
    let timer = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setBar(eased);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        timer = window.setTimeout(() => {
          journalLoaderPlayed = true;
          setVisible(false);
        }, 180);
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [persistent, reduceMotion]);

  if (reduceMotion && !persistent) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="jmag-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading Journal"
          initial={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.7, ease: pressEase }}
        >
          <div className="jmag-halftone" aria-hidden="true" />

          <span className="jmag-crop jmag-crop-tl" aria-hidden="true">+</span>
          <span className="jmag-crop jmag-crop-tr" aria-hidden="true">+</span>
          <span className="jmag-crop jmag-crop-bl" aria-hidden="true">+</span>
          <span className="jmag-crop jmag-crop-br" aria-hidden="true">+</span>

          <div className="jmag-inner">
            <div className="jmag-top-rule mono">
              <span>ByteWolf Dispatch</span>
              <span className="jmag-cmyk" aria-hidden="true">
                <i className="c" />
                <i className="m" />
                <i className="y" />
                <i className="k" />
              </span>
              <span>Issue 01 &nbsp;·&nbsp; 2027</span>
            </div>

            <div className="jmag-center">
              <motion.span
                className="jmag-kicker mono"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: snapEase }}
              >
                Printing edition
              </motion.span>
              <div className="jmag-masthead-mask">
                <motion.div
                  className="jmag-masthead"
                  initial={{ y: "108%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.55, delay: 0.06, ease: snapEase }}
                >
                  JOURNAL<span>.</span>
                </motion.div>
              </div>
              <motion.div
                className="jmag-stamp mono"
                initial={{ opacity: 0, scale: 1.25, rotate: -10 }}
                animate={{ opacity: 1, scale: 1, rotate: -4 }}
                transition={{ duration: 0.36, delay: 0.34, ease: snapEase }}
              >
                Vol. 01 — 2027
              </motion.div>
            </div>

            <div className="jmag-bottom">
              <div className="jmag-bar-track" aria-hidden="true">
                <div
                  className="jmag-bar-fill"
                  style={{ transform: persistent ? "scaleX(0.65)" : `scaleX(${bar})` }}
                />
              </div>
              <div className="jmag-foot mono">
                <span>Offset Press</span>
                <span>{persistent ? "…" : `${Math.round(bar * 100)}%`}</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
