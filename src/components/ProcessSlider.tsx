"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const services = [
  ["Web development", "I design and build responsive websites, online stores, and web apps with customer accounts, payments, and admin tools."],
  ["Mobile apps", "I use Flutter to build iOS and Android apps that share a codebase. I can also build the backend and dashboard your team needs to run them."],
  ["AI automation", "I connect your existing tools to automate repetitive work, from routing leads to answering questions about your own documents."],
  ["Browser extensions", "I build Chrome and Edge extensions that bring shortcuts and data into the pages your team already uses."],
  ["Data analytics", "I turn sales and operations records into searchable dashboards and scheduled reports using Python and SQL."],
];
const process = [
  ["Discovery", "We’ll start with a call about who will use the product and what they need it to do. I’ll send a scope, estimate, and delivery dates."],
  ["Design", "I’ll map the main user journeys and share an interactive prototype. You can try it and ask for changes before development."],
  ["Development", "I build in small stages, sharing working previews so you can test each feature and give feedback."],
  ["Launch", "We’ll check the release on real devices, go live, and walk through the admin tools together."],
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function ProcessSlider() {
  const [showProcess, setShowProcess] = useState(false);
  const reduceMotion = useReducedMotion();
  const mode = showProcess ? "process" : "services";
  const items = showProcess ? process : services;
  const direction = showProcess ? 1 : -1;

  return (
    <section className="service-block" id="services">
      <div className="frame two-column block-space">
        <div>
          <div className="heading-swap">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h2
                key={mode}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease }}
              >
                {showProcess ? "Process" : "Services"}<span>.</span>
              </motion.h2>
            </AnimatePresence>
          </div>
          <div className="selector process-selector" role="group" aria-label="Services or process">
            {([
              { value: false, label: "What I do" },
              { value: true, label: "How I work" },
            ] as const).map((tab) => {
              const active = showProcess === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setShowProcess(tab.value)}
                >
                  {active && (
                    <motion.span
                      layoutId="process-selector-pill"
                      className="selector-pill"
                      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="selector-label">{tab.label}</span>
                </button>
              );
            })}
          </div>
          <a className="text-link" href="#pricing">See pricing <ArrowDownRight /></a>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={reduceMotion ? false : { opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: direction * -16 }}
            transition={{ duration: 0.26, ease }}
          >
            <Accordion type="single" collapsible defaultValue="0" className="disclosures">
              {items.map(([title, description], i) => (
                <motion.div
                  key={title}
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: reduceMotion ? 0 : i * 0.045, ease }}
                >
                  <AccordionItem value={String(i)}>
                    <AccordionTrigger><span><small>0{i + 1}</small>{title}</span></AccordionTrigger>
                    <AccordionContent>{description}</AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
