"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const snapEase = [0.22, 1, 0.36, 1] as const;
const exitEase = [0.78, 0, 0.16, 1] as const;

// Persists for the lifetime of the SPA session: plays on fresh load/refresh of "/",
// never replays when navigating back to Home from another page.
let homeLoaderPlayed = false;

export function PageLoader() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !homeLoaderPlayed);

  useEffect(() => {
    if (homeLoaderPlayed || reduceMotion) {
      homeLoaderPlayed = true;
      setVisible(false);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      homeLoaderPlayed = true;
      setVisible(false);
      document.body.style.overflow = prevOverflow;
    }, 1180);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="bw-loader-simple"
          role="status"
          aria-live="polite"
          aria-label="Loading ByteWolf"
          initial={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.72, ease: exitEase }}
        >
          <div className="bw-simple-lockup">
            <motion.img
              src="/wolf.png"
              alt=""
              width={86}
              height={86}
              className="bw-simple-wolf"
              initial={{ opacity: 0, scale: 0.65, rotate: -14, x: 42 }}
              animate={{
                opacity: 1,
                scale: [0.65, 1.08, 1],
                rotate: [-14, 6, 0],
                x: [42, 42, 0],
              }}
              transition={{
                duration: 0.82,
                times: [0, 0.48, 1],
                ease: snapEase,
              }}
            />

            <span className="bw-simple-mask">
              <motion.span
                className="bw-simple-word"
                initial={{ x: "-105%", opacity: 0 }}
                animate={{ x: "0%", opacity: 1 }}
                transition={{ duration: 0.56, delay: 0.36, ease: snapEase }}
              >
                Byte<span className="bw-simple-blue">Wolf</span>
                <span className="bw-simple-dot">.</span>
              </motion.span>
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
