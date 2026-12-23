"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { profiles } from "@/lib/studio";

const ease = [0.22, 1, 0.36, 1] as const;

const portraits = [
  { src: "/portrait/study-1.webp", caption: "01 — Candid", alt: "Prince Kumar Singh laughing" },
  { src: "/portrait/study-2.webp", caption: "02 — Studio", alt: "Prince Kumar Singh facing the camera" },
  { src: "/portrait/study-3.webp", caption: "03 — Profile", alt: "Prince Kumar Singh looking to the side" },
];

const principles = [
  ["01", "Founder-led, zero handoffs", "You talk directly to the person designing, writing the code, and shipping the release."],
  ["02", "Clarity before code", "Scope, user flows, and timelines are agreed upfront so you never wonder what ships next."],
  ["03", "Built for real teams", "Every dashboard, app, and AI workflow is engineered for daily use, speed, and long-term maintenance."],
];

const capabilities = [
  "Web Platforms & E-commerce",
  "Flutter iOS & Android Apps",
  "AI Automation & RAG Pipelines",
  "Chrome & Edge Extensions",
  "Python & SQL Analytics",
  "UI/UX Prototyping & Motion",
];

export default function Studio() {
  const reduceMotion = useReducedMotion();

  return (
    <Layout>
      <section className="frame st-page">
        <header className="st-head">
          <div className="v-masthead-rule mono">
            <span>ByteWolf Studio</span>
            <span>Founded by Prince Kumar Singh</span>
            <span>India &nbsp;/&nbsp; Worldwide</span>
          </div>
          <motion.h1
            className="st-title"
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            Small studio,<br />sharp software<span>.</span>
          </motion.h1>
          <p className="st-lead">
            ByteWolf is an independent digital studio building websites, mobile apps, browser extensions, and practical AI systems for teams that want speed without agency bloat.
          </p>
        </header>

        {/* Triptych using the three saved studio portraits */}
        <div className="st-triptych">
          {portraits.map((item, idx) => (
            <motion.figure
              key={item.src}
              className="st-portrait"
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: reduceMotion ? 0 : idx * 0.08, ease }}
            >
              <div className="st-portrait-media">
                <img src={item.src} alt={item.alt} width={820} height={880} loading="lazy" />
              </div>
              <figcaption className="mono">{item.caption}</figcaption>
            </motion.figure>
          ))}
        </div>

        {/* Principles */}
        <section className="st-principles">
          <h2 className="st-subhead">How I think<span>.</span></h2>
          <div className="st-principles-grid">
            {principles.map(([num, title, desc]) => (
              <article key={num} className="st-principle">
                <span className="mono st-num">{num}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Capabilities Ledger */}
        <section className="st-capabilities">
          <h2 className="st-subhead">Capabilities<span>.</span></h2>
          <ul className="st-cap-list">
            {capabilities.map((cap, idx) => (
              <li key={cap}>
                <span className="mono st-num">0{idx + 1}</span>
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="st-cta">
          <h2>Ready to build something sharp?</h2>
          <div className="st-cta-actions">
            <Link href="/contact" className="pill blue">
              Start a project <ArrowUpRight size={19} />
            </Link>
            <a href={profiles.github} target="_blank" rel="noopener noreferrer" className="text-link">
              GitHub <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>
    </Layout>
  );
}
