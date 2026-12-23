"use client";

import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const scrollY = useTransform(scrollYProgress, [0, 1], [12, 0]);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const moveX = useSpring(useTransform(px, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 24 });
  const moveY = useSpring(useTransform(py, [-0.5, 0.5], [-6, 6]), { stiffness: 200, damping: 24 });
  const tiltY = useSpring(useTransform(px, [-0.5, 0.5], [-3, 3]), { stiffness: 200, damping: 24 });

  function handleMove(event: PointerEvent<HTMLElement>) {
    if (reduceMotion || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handleLeave() {
    px.set(0);
    py.set(0);
  }

  return (
    <section
      ref={sectionRef}
      className="about-open"
      id="about"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className="frame about-open-inner">
        <div className="about-cutout-col">
          <motion.div
            className="about-cutout-wrap"
            style={reduceMotion ? undefined : { y: scrollY, x: moveX, rotateY: tiltY }}
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.72, ease }}
          >
            <motion.img
              src="/portrait/study-4-cutout.webp?v=2"
              alt="Prince Kumar Singh, founder of ByteWolf"
              width={1002}
              height={803}
              className="about-cutout-img"
              style={reduceMotion ? undefined : { y: moveY }}
              draggable={false}
            />
          </motion.div>
        </div>

        <motion.div
          className="about-copy about-open-copy"
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, delay: reduceMotion ? 0 : 0.08, ease }}
        >
          <p className="mono">About me</p>
          <h2>Behind ByteWolf<span>.</span></h2>
          <p>
            I’m Prince Kumar Singh, a full-stack developer based in India. At ByteWolf, I work directly with your team from the first sketch to launch.
          </p>
          <p>
            Some days that means helping engineers find a spare part on a phone. Other days it means building a search tool that finds the right page in a stack of PDFs.
          </p>
          <Link className="pill" href="/contact">
            Work with me <ArrowUpRight size={19} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
