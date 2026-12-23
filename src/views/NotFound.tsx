"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Layout from "@/components/layout/Layout";

const wolfLines = [
  "I sniffed the whole server. Nothing.",
  "I ate that page. My bad.",
  "Bro, check the URL again.",
  "Moved to localhost:9999 without telling me.",
  "Woof. Still lost.",
  "At least you found me.",
];

const dodgeLabels = ["Nope.", "Too slow.", "Go home.", "Nice try.", "Not happening."];

export default function NotFound() {
  const reduceMotion = useReducedMotion();
  const [boops, setBoops] = useState(0);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [dodge, setDodge] = useState({ x: 0, y: 0, count: 0 });

  function boopWolf() {
    setBoops((b) => b + 1);
    setQuoteIdx((i) => (i + 1) % wolfLines.length);
  }

  function dodgeButton() {
    if (reduceMotion) return;
    const x = Math.round((Math.random() - 0.5) * 200);
    const y = Math.round((Math.random() - 0.5) * 90);
    setDodge((prev) => ({ x, y, count: prev.count + 1 }));
  }

  return (
    <Layout>
      <section className="frame nf-stage" aria-labelledby="nf-heading">
        <p className="mono nf-eyebrow">Error 404 &nbsp;·&nbsp; Page ran away</p>

        {/* Giant 4 [lost sniffing wolf] 4 */}
        <div className="nf-hero">
          <span className="nf-digit" aria-hidden="true">4</span>

          <div className="nf-wolf-wrap">
            <AnimatePresence mode="wait">
              <motion.div
                key={quoteIdx}
                className="nf-bubble mono"
                initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.85, rotate: -3 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: -2 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                role="status"
                aria-live="polite"
              >
                {wolfLines[quoteIdx]}
              </motion.div>
            </AnimatePresence>

            <motion.button
              type="button"
              className="nf-wolf-btn"
              onClick={boopWolf}
              aria-label="Boop the lost ByteWolf"
              animate={
                reduceMotion
                  ? undefined
                  : boops > 0
                    ? { rotate: [0, -24, 24, -12, 0], scale: [1, 1.15, 0.94, 1] }
                    : { rotate: [-9, 9, -9], y: [0, -8, 0] }
              }
              key={`wolf-${boops}`}
              transition={
                boops > 0
                  ? { duration: 0.52, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
              }
              whileTap={{ scale: 0.88 }}
            >
              <img src="/wolf.png" alt="Confused ByteWolf" width={160} height={160} draggable={false} />
            </motion.button>

            <span className="mono nf-boop-hint">
              {boops === 0 ? "↑ Boop the wolf" : `Wolf booped ${boops}×`}
            </span>
          </div>

          <span className="nf-digit" aria-hidden="true">4</span>
        </div>

        <h1 id="nf-heading" className="nf-title">
          Well, this is awkward<span>.</span>
        </h1>
        <p className="nf-sub">
          You typed a URL that doesn’t exist, or this page quietly resigned. Either way, our wolf is pretending he knows where it went.
        </p>

        <div className="nf-actions">
          <Link href="/" className="pill blue">
            <ArrowLeft size={18} /> Take me home
          </Link>
          <Link href="/portfolio" className="pill">
            See real work <ArrowUpRight size={18} />
          </Link>
          <motion.button
            type="button"
            className="nf-dodge mono"
            onMouseEnter={dodgeButton}
            onFocus={dodgeButton}
            onClick={dodgeButton}
            animate={{ x: dodge.x, y: dodge.y }}
            transition={{ type: "spring", stiffness: 520, damping: 22 }}
          >
            {dodge.count === 0 ? "Stay lost" : dodgeLabels[(dodge.count - 1) % dodgeLabels.length]}
          </motion.button>
        </div>
      </section>
    </Layout>
  );
}
