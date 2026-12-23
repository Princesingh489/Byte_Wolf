"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, BookOpen, Check, Link2, Minus, Plus } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { format, parseISO } from "date-fns";
import DOMPurify from "dompurify";
import Layout from "@/components/layout/Layout";
import { getRelatedJournals, useBlogList, useBlogPost } from "@/hooks/useBlog";
import { smoothScrollTo } from "@/lib/scroll";
import { HeroContent, HeroItem, FadeUp, FadeScale } from "@/components/ui/scroll-animation";

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}

function buildIndexedContent(rawHtml: string): { html: string; toc: TocItem[] } {
  if (typeof window === "undefined") {
    return { html: rawHtml, toc: [] };
  }
  const clean = DOMPurify.sanitize(rawHtml);
  const parser = new DOMParser();
  const doc = parser.parseFromString(clean, "text/html");
  const headings = Array.from(doc.querySelectorAll("h2, h3"));
  const usedIds = new Map<string, number>();
  const toc: TocItem[] = [];

  for (const el of headings) {
    const text = (el.textContent || "").trim();
    if (!text) continue;
    const base = slugifyHeading(text) || "section";
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    el.setAttribute("id", id);
    toc.push({ id, text, level: el.tagName === "H3" ? 3 : 2 });
  }

  return { html: doc.body.innerHTML, toc };
}

export default function BlogDetail() {
  const slug = useParams<{ slug: string }>()?.slug;
  const { data: post, isLoading, error } = useBlogPost(slug || "");
  const { data: allPosts = [] } = useBlogList();
  const [readerMode, setReaderMode] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [copied, setCopied] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [readPct, setReadPct] = useState(0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  const { html: indexedHtml, toc } = useMemo(
    () => (post?.content ? buildIndexedContent(post.content) : { html: "", toc: [] }),
    [post?.content],
  );

  // Track active heading & reading percentage while scrolling
  useEffect(() => {
    setActiveId(toc[0]?.id ?? "");

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setReadPct(Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100))));

      if (!toc.length) return;
      const probe = window.scrollY + 180;
      let current = toc[0].id;
      for (const item of toc) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= probe) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [toc]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-20 max-w-3xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-32" />
            <div className="h-4 bg-muted rounded w-1/4" />
            <div className="h-12 bg-muted rounded w-full" />
            <div className="aspect-wide bg-muted rounded-2xl" />
            <div className="space-y-4">
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-3/4" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !post) {
    return (
      <Layout>
        <div className="container py-20">
          <div className="max-w-xl mx-auto text-center">
            <h1 className="text-3xl font-bold mb-4">Essay Not Found</h1>
            <p className="text-muted-foreground mb-8">
              The journal entry you&apos;re looking for doesn&apos;t exist or has been moved.
            </p>
            <Link href="/journal" className="pill blue">
              <ArrowLeft size={18} />
              Back to Journal
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const related = getRelatedJournals(post, allPosts, 3);
  const hasToc = toc.length > 0;

  return (
    <Layout>
      <motion.div className="reading-progress" style={{ scaleX }} aria-hidden="true" />
      <div className="vr-shell" data-reader={readerMode}>
        <article className="frame vr-article">
          <HeroContent>
            {/* Top editorial bar */}
            <HeroItem>
              <div className="vr-topbar">
                <Link href="/journal" className="vr-back mono">
                  <ArrowLeft size={15} /> Back to Journal
                </Link>

                <div className="vr-tools" role="group" aria-label="Reading controls">
                  <button
                    type="button"
                    className="vr-tool-btn mono"
                    aria-pressed={readerMode}
                    onClick={() => setReaderMode((r) => !r)}
                    title="Toggle warm reading mode"
                  >
                    <BookOpen size={14} /> {readerMode ? "Standard" : "Reader"}
                  </button>
                  <button
                    type="button"
                    className="vr-tool-btn vr-icon-btn"
                    onClick={() => setFontScale((s) => Math.max(0.9, +(s - 0.1).toFixed(2)))}
                    aria-label="Decrease font size"
                  >
                    <Minus size={14} />
                  </button>
                  <button
                    type="button"
                    className="vr-tool-btn vr-icon-btn"
                    onClick={() => setFontScale((s) => Math.min(1.3, +(s + 0.1).toFixed(2)))}
                    aria-label="Increase font size"
                  >
                    <Plus size={14} />
                  </button>
                  <button
                    type="button"
                    className="vr-tool-btn mono"
                    onClick={copyLink}
                    aria-label="Copy link to essay"
                  >
                    {copied ? <Check size={14} /> : <Link2 size={14} />}
                    {copied ? "Copied" : "Share"}
                  </button>
                </div>
              </div>
            </HeroItem>

            {/* Editorial Magazine Cover Header */}
            <header className="vr-header">
              <HeroItem>
                <div className="vr-kicker mono">
                  <span className="v-topic-accent">{post.topic}</span>
                  <span>No. {post.issue || "01"}</span>
                  <span>{format(parseISO(post.publish_date), "MMMM d, yyyy")}</span>
                  <span>{post.read_time || 5} min read</span>
                </div>
              </HeroItem>
              <HeroItem>
                <h1 className="vr-title">{post.title}</h1>
              </HeroItem>
              {post.excerpt && (
                <HeroItem>
                  <p className="vr-deck">{post.excerpt}</p>
                </HeroItem>
              )}
              <HeroItem>
                <p className="vr-byline mono">By {post.author || "Prince Kumar Singh"}</p>
              </HeroItem>
            </header>
          </HeroContent>

          {/* Wide Hero Visual */}
          {post.thumbnail_url && (
            <FadeScale className="vr-hero-media">
              <img src={post.thumbnail_url} alt={post.title} />
            </FadeScale>
          )}

          {/* Essay Body + Auto-Generated Sticky Index */}
          {post.content && (
            <div className={hasToc ? "vr-layout vr-layout-with-toc" : "vr-layout"}>
              {hasToc && (
                <aside className="vr-toc" aria-label="On this page">
                  <div className="vr-toc-inner">
                    <div className="vr-toc-head mono">
                      <span>Index</span>
                      <span className="vr-toc-pct">{readPct}%</span>
                    </div>
                    <nav className="vr-toc-list">
                      {toc.map((item, idx) => {
                        const active = item.id === activeId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className="vr-toc-item"
                            data-active={active}
                            data-level={item.level}
                            onClick={() => {
                              setActiveId(item.id);
                              smoothScrollTo(item.id, true);
                            }}
                          >
                            {active && (
                              <motion.span
                                layoutId="vr-toc-bar"
                                className="vr-toc-bar"
                                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                                aria-hidden="true"
                              />
                            )}
                            <span className="mono vr-toc-num">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="vr-toc-text">{item.text}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                </aside>
              )}

              <FadeUp delay={0.12} className="vr-body-col">
                <div
                  className="vr-prose"
                  style={{ fontSize: `${fontScale * 1.16}rem` }}
                  dangerouslySetInnerHTML={{ __html: indexedHtml }}
                />

                <div className="vr-signoff">
                  <span className="mono v-topic-accent">ByteWolf Dispatch</span>
                  <p>
                    Written by <strong>{post.author || "Prince Kumar Singh"}</strong> — founder of ByteWolf, building web platforms, mobile apps, and practical AI systems.
                  </p>
                </div>
              </FadeUp>
            </div>
          )}
        </article>

        {/* Recommended Similar Journals */}
        {related.length > 0 && (
          <section className="frame vr-related" aria-labelledby="read-next-heading">
            <div className="vr-related-head">
              <h2 id="read-next-heading">Read next<span>.</span></h2>
              <Link href="/journal" className="text-link">
                All essays <ArrowUpRight />
              </Link>
            </div>
            <div className="v-grid">
              {related.map((item) => (
                <Link key={item.id} href={`/journal/${item.slug}`} className="v-card">
                  <div className="v-card-media">
                    {item.thumbnail_url && (
                      <img src={item.thumbnail_url} alt={item.title} loading="lazy" decoding="async" />
                    )}
                    <span className="v-no mono">No. {item.issue || "01"}</span>
                  </div>
                  <div className="v-card-body">
                    <div className="v-meta mono">
                      <span className="v-topic-accent">{item.topic}</span>
                      <span>{item.read_time || 5} min</span>
                    </div>
                    <h3>{item.title}</h3>
                    {item.excerpt && <p className="v-card-excerpt">{item.excerpt}</p>}
                    <div className="v-card-foot mono">
                      <span>{format(parseISO(item.publish_date), "dd MMM yyyy")}</span>
                      <span className="v-card-arrow"><ArrowUpRight size={17} /></span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
