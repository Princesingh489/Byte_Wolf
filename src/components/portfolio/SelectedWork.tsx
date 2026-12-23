"use client";

import Link from "next/link";
import { useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, LayoutGrid, List } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

type Project = Tables<"portfolio"> & {
  tags?: string[];
  client?: string;
  live_url?: string;
};

const ease = [0.22, 1, 0.36, 1] as const;

export default function SelectedWork({ projects }: { projects: Tables<"portfolio">[] }) {
  const reduceMotion = useReducedMotion();
  const items = projects as Project[];
  const [activeIndex, setActiveIndex] = useState(0);
  const [view, setView] = useState<"index" | "gallery">("index");
  const [stageHover, setStageHover] = useState(false);

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothX = useSpring(cursorX, { stiffness: 360, damping: 28, mass: 0.4 });
  const smoothY = useSpring(cursorY, { stiffness: 360, damping: 28, mass: 0.4 });

  if (!items.length) return null;

  const safeIndex = activeIndex % items.length;
  const activeProject = items[safeIndex];
  const totalLabel = String(items.length).padStart(2, "0");
  const activeLabel = String(safeIndex + 1).padStart(2, "0");

  function handleStageMove(event: PointerEvent<HTMLAnchorElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    cursorX.set(event.clientX - rect.left);
    cursorY.set(event.clientY - rect.top);
  }

  function handleGalleryGlow(event: PointerEvent<HTMLAnchorElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }

  return (
    <section id="work" className="frame block-space aw-work">
      {/* Header */}
      <div className="aw-work-head">
        <div>
          <p className="mono aw-eyebrow">
            <span className="aw-live-dot" aria-hidden="true" />
            Selected archive &nbsp;/&nbsp; 2027
          </p>
          <h2 className="aw-title">
            Selected work<span>.</span>
          </h2>
        </div>

        <div className="aw-controls">
          {/* Index / Gallery view switch */}
          <div className="selector process-selector aw-view-switch" role="group" aria-label="Project layout">
            {([
              { id: "index", label: "Index", Icon: List },
              { id: "gallery", label: "Gallery", Icon: LayoutGrid },
            ] as const).map(({ id, label, Icon }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setView(id)}
                >
                  {active && (
                    <motion.span
                      layoutId="work-view-pill"
                      className="selector-pill"
                      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="selector-label aw-switch-label">
                    <Icon size={14} /> {label}
                  </span>
                </button>
              );
            })}
          </div>

          <Link className="text-link showcase-all" href="/portfolio">
            Full archive <span className="mono count-badge">{totalLabel}</span> <ArrowUpRight />
          </Link>
        </div>
      </div>

      {/* Mode Switch */}
      <AnimatePresence mode="wait" initial={false}>
        {view === "index" ? (
          <motion.div
            key="index-view"
            className="aw-stage-wrap"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.34, ease }}
          >
            {/* Left: Interactive Project Ledger */}
            <div className="aw-ledger" role="list" aria-label="Selected projects">
              <div className="aw-ledger-top mono">
                <span>Project</span>
                <span className="aw-counter">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={activeLabel}
                      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, ease }}
                    >
                      {activeLabel}
                    </motion.span>
                  </AnimatePresence>
                  <span>&nbsp;/ {totalLabel}</span>
                </span>
              </div>

              {items.map((project, idx) => {
                const active = idx === safeIndex;
                const num = String(idx + 1).padStart(2, "0");
                const year = project.year || new Date(project.created_at).getFullYear();

                return (
                  <Link
                    key={project.id}
                    href={`/portfolio/${project.slug}`}
                    role="listitem"
                    className="aw-row"
                    data-active={active}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                  >
                    {active && (
                      <motion.span
                        layoutId="aw-row-indicator"
                        className="aw-row-bar"
                        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                        aria-hidden="true"
                      />
                    )}

                    {/* Mobile thumbnail (hidden on desktop) */}
                    <div className="aw-row-mobile-thumb">
                      <img src={project.preview_image_1} alt="" loading="lazy" decoding="async" />
                    </div>

                    <div className="aw-row-main">
                      <div className="aw-row-top">
                        <span className="mono aw-row-num">{num}</span>
                        <span className="mono aw-row-cat">
                          {project.category} &nbsp;·&nbsp; {year}
                        </span>
                      </div>
                      <h3 className="aw-row-title">{project.title}</h3>
                      {Array.isArray(project.tags) && project.tags.length > 0 && (
                        <div className="aw-row-tags">
                          {project.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="aw-mini-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>

                    <span className="aw-row-arrow" aria-hidden="true">
                      <ArrowUpRight size={22} />
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Right: Sticky Cinema Stage with Clip-Path Wipe & Magnetic Cursor */}
            <div className="aw-stage-col">
              <Link
                href={`/portfolio/${activeProject.slug}`}
                className="aw-stage"
                onPointerEnter={() => setStageHover(true)}
                onPointerLeave={() => setStageHover(false)}
                onPointerMove={handleStageMove}
                aria-label={`Open case study for ${activeProject.title}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeProject.id}
                    className="aw-stage-frame"
                    initial={
                      reduceMotion
                        ? false
                        : { clipPath: "inset(100% 0% 0% 0%)", scale: 1.08, opacity: 0.7 }
                    }
                    animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1, opacity: 1 }}
                    exit={
                      reduceMotion
                        ? undefined
                        : { clipPath: "inset(0% 0% 100% 0%)", scale: 1.04, opacity: 0.6 }
                    }
                    transition={{ duration: 0.56, ease }}
                  >
                    <img
                      src={activeProject.preview_image_1}
                      alt={activeProject.title}
                      className="aw-stage-img"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="aw-stage-scrim" aria-hidden="true" />
                <div className="aw-stage-grain" aria-hidden="true" />

                {/* Floating top badges */}
                <div className="aw-stage-top">
                  <span className="mono aw-stage-chip">
                    {activeLabel} / {totalLabel}
                  </span>
                  <span className="mono aw-stage-chip aw-stage-chip-solid">
                    {activeProject.category}
                  </span>
                </div>

                {/* Magnetic cursor pill */}
                {!reduceMotion && (
                  <motion.span
                    className="aw-cursor-pill mono"
                    style={{ x: smoothX, y: smoothY }}
                    animate={{
                      opacity: stageHover ? 1 : 0,
                      scale: stageHover ? 1 : 0.72,
                    }}
                    transition={{ duration: 0.22, ease }}
                    aria-hidden="true"
                  >
                    Open case <ArrowUpRight size={14} />
                  </motion.span>
                )}

                {/* Bottom glass caption */}
                <div className="aw-stage-caption">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`cap-${activeProject.id}`}
                      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, ease }}
                    >
                      {activeProject.client && (
                        <p className="mono aw-stage-client">{activeProject.client}</p>
                      )}
                      <h3>{activeProject.title}</h3>
                      {activeProject.description && (
                        <p className="aw-stage-desc">{activeProject.description}</p>
                      )}
                    </motion.div>
                  </AnimatePresence>
                  <span className="aw-stage-action">
                    <ArrowUpRight size={20} />
                  </span>
                </div>
              </Link>

              {/* Progress rail below the stage */}
              <div className="aw-progress-rail" aria-hidden="true">
                {items.map((project, idx) => (
                  <button
                    key={project.id}
                    type="button"
                    tabIndex={-1}
                    className="aw-progress-seg"
                    data-active={idx === safeIndex}
                    onClick={() => setActiveIndex(idx)}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="gallery-view"
            className="aw-gallery"
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -14 }}
            transition={{ duration: 0.36, ease }}
          >
            {items.map((project, idx) => {
              const wide = idx === 0 || idx === 3;
              const year = project.year || new Date(project.created_at).getFullYear();
              return (
                <motion.div
                  key={project.id}
                  className={wide ? "aw-gal-item aw-gal-wide" : "aw-gal-item"}
                  initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.56, delay: reduceMotion ? 0 : (idx % 3) * 0.07, ease }}
                >
                  <Link
                    href={`/portfolio/${project.slug}`}
                    className="showcase-card aw-gal-card"
                    onPointerMove={handleGalleryGlow}
                  >
                    <span className="showcase-glow" aria-hidden="true" />
                    <div className="aw-gal-media">
                      <img src={project.preview_image_1} alt={project.title} loading="lazy" decoding="async" />
                      <span className="showcase-index-chip mono">0{idx + 1}</span>
                      <span className="showcase-open-chip mono">
                        Case study <ArrowUpRight size={13} />
                      </span>
                    </div>
                    <div className="aw-gal-body">
                      <div className="showcase-card-title-row">
                        <div>
                          <p className="mono showcase-category">
                            {project.category} &nbsp;/&nbsp; {year}
                          </p>
                          <h3>{project.title}</h3>
                        </div>
                        <span className="round-link"><ArrowUpRight /></span>
                      </div>
                      {project.description && (
                        <p className="showcase-card-desc">{project.description}</p>
                      )}
                      {Array.isArray(project.tags) && project.tags.length > 0 && (
                        <div className="showcase-tags">
                          {project.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="showcase-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
