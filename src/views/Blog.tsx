"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { JournalLoader } from "@/components/blog/JournalLoader";
import { useBlogList } from "@/hooks/useBlog";

const ease = [0.22, 1, 0.36, 1] as const;
const PAGE_SIZE = 6;

function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <div className="v-grid v-skeleton-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="v-skel-card">
          <div className="v-skel-media v-shimmer" />
          <div className="v-skel-meta">
            <span className="v-shimmer" />
            <span className="v-shimmer" />
          </div>
          <div className="v-skel-line v-skel-lg v-shimmer" />
          <div className="v-skel-line v-skel-md v-shimmer" />
          <div className="v-skel-line v-skel-sm v-shimmer" />
        </div>
      ))}
    </div>
  );
}

export default function Blog() {
  const { data = [] } = useBlogList();
  const [topic, setTopic] = useState("All");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const topics = ["All", ...new Set(data.map((p) => p.topic))];
  const current = topics.includes(topic) ? topic : "All";
  const filtered = current === "All" ? data : data.filter((p) => p.topic === current);

  const visibleEntries = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const [lead, ...rest] = visibleEntries;

  // Reset pagination when topic changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    setIsLoadingMore(false);
  }, [current]);

  // Infinite scroll trigger with smooth skeleton loading state
  useEffect(() => {
    if (!hasMore || isLoadingMore) return;
    const node = sentinelRef.current;
    if (!node) return;

    let timer = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setIsLoadingMore(true);
        observer.disconnect();
        timer = window.setTimeout(() => {
          setVisibleCount((prev) => Math.min(filtered.length, prev + PAGE_SIZE));
          setIsLoadingMore(false);
        }, reduceMotion ? 120 : 560);
      },
      { rootMargin: "220px 0px" },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [hasMore, isLoadingMore, filtered.length, reduceMotion]);

  return (
    <Layout>
      <JournalLoader />
      <section className="frame v-journal">
        {/* Vogue Editorial Masthead */}
        <header className="v-masthead">
          <div className="v-masthead-rule mono">
            <span>Issue 01 &nbsp;·&nbsp; 2027</span>
            <span>ByteWolf Dispatch</span>
            <span>{String(data.length).padStart(2, "0")} Essays</span>
          </div>
          <h1 className="v-title">
            Journal<span>.</span>
          </h1>
          <p className="v-deck">
            Essays on agentic AI, tactile design, compiler-era engineering, and building software with taste.
          </p>
        </header>

        {/* Gliding Topic Filter Bar */}
        <div className="v-filter-bar">
          <div className="selector process-selector v-topics" role="group" aria-label="Filter journal by topic">
            {topics.map((item) => {
              const active = item === current;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopic(item)}
                >
                  {active && (
                    <motion.span
                      layoutId="journal-topic-pill"
                      className="selector-pill"
                      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="selector-label">{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cover Story + Infinite Magazine Grid */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current}
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease }}
          >
            {lead && (
              <Link href={`/journal/${lead.slug}`} className="v-cover">
                <div className="v-cover-media">
                  {lead.thumbnail_url && (
                    <img src={lead.thumbnail_url} alt={lead.title} loading="eager" />
                  )}
                  <span className="v-cover-tag mono">
                    Cover Story &nbsp;·&nbsp; No. {lead.issue || "01"}
                  </span>
                </div>
                <div className="v-cover-body">
                  <div className="v-meta mono">
                    <span className="v-topic-accent">{lead.topic}</span>
                    <span>
                      {format(parseISO(lead.publish_date), "dd MMM yyyy")} &nbsp;/&nbsp; {lead.read_time || 5} min read
                    </span>
                  </div>
                  <h2>{lead.title}</h2>
                  {lead.excerpt && <p className="v-excerpt">{lead.excerpt}</p>}
                  <span className="v-read-link">
                    Read essay <ArrowUpRight size={19} />
                  </span>
                </div>
              </Link>
            )}

            {rest.length > 0 && (
              <div className="v-grid">
                {rest.map((post, idx) => (
                  <motion.article
                    key={post.id}
                    className="v-card-wrap"
                    initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.42,
                      delay: reduceMotion ? 0 : (idx % PAGE_SIZE) * 0.05,
                      ease,
                    }}
                  >
                    <Link href={`/journal/${post.slug}`} className="v-card">
                      <div className="v-card-media">
                        {post.thumbnail_url && (
                          <img src={post.thumbnail_url} alt={post.title} loading="lazy" decoding="async" />
                        )}
                        <span className="v-no mono">No. {post.issue || String(idx + 2).padStart(2, "0")}</span>
                      </div>
                      <div className="v-card-body">
                        <div className="v-meta mono">
                          <span className="v-topic-accent">{post.topic}</span>
                          <span>{post.read_time || 5} min</span>
                        </div>
                        <h3>{post.title}</h3>
                        {post.excerpt && <p className="v-card-excerpt">{post.excerpt}</p>}
                        <div className="v-card-foot mono">
                          <span>{format(parseISO(post.publish_date), "dd MMM yyyy")}</span>
                          <span className="v-card-arrow"><ArrowUpRight size={17} /></span>
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                ))}
              </div>
            )}

            {/* Infinite scroll loading skeleton */}
            {isLoadingMore && <SkeletonCards count={Math.min(3, filtered.length - visibleCount)} />}

            {/* Sentinel for IntersectionObserver */}
            {hasMore && !isLoadingMore && (
              <div ref={sentinelRef} className="v-sentinel" aria-hidden="true" />
            )}

            {/* Colophon once all matching journals are loaded */}
            {!hasMore && filtered.length > 0 && (
              <p className="v-colophon mono">
                End of {current === "All" ? "Issue 01" : current} &nbsp;·&nbsp; {filtered.length}{" "}
                {filtered.length === 1 ? "essay" : "essays"}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </section>
    </Layout>
  );
}
