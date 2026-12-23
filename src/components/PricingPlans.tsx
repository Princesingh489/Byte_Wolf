"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { plans } from "@/lib/studio";

const ease = [0.22, 1, 0.36, 1] as const;

function AnimatedPrice({ price, usd }: { price: number; usd: boolean }) {
  const reduceMotion = useReducedMotion();
  const target = usd ? Math.round(price / 80) : price;
  const symbol = usd ? "$" : "₹";
  const locale = usd ? "en-US" : "en-IN";
  const [displayValue, setDisplayValue] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const start = currentRef.current;
    if (start === target) return;
    if (reduceMotion) {
      currentRef.current = target;
      setDisplayValue(target);
      return;
    }

    const duration = 520;
    const startTime = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      const next = Math.round(start + (target - start) * eased);
      currentRef.current = next;
      setDisplayValue(next);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplayValue(target);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reduceMotion]);

  return (
    <span className="price-value">
      <span className="currency-slot">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={symbol}
            className="currency-symbol"
            initial={reduceMotion ? false : { opacity: 0, y: usd ? 14 : -14, rotateX: -70 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: usd ? -14 : 14, rotateX: 70 }}
            transition={{ duration: 0.24, ease }}
          >
            {symbol}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="price-digits">{displayValue.toLocaleString(locale)}</span>
    </span>
  );
}

export default function PricingPlans() {
  const [usd, setUsd] = useState(false);
  const [hasToggled, setHasToggled] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <section id="pricing" className="frame block-space">
      <div className="heading-row">
        <h2>Pricing<span>.</span></h2>
        <div className="selector process-selector" aria-label="Currency" role="group">
          {([
            { value: false, label: "₹ INR" },
            { value: true, label: "$ USD" },
          ] as const).map((option) => {
            const active = usd === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (option.value !== usd) {
                    setHasToggled(true);
                    setUsd(option.value);
                  }
                }}
              >
                {active && (
                  <motion.span
                    layoutId="pricing-selector-pill"
                    className="selector-pill"
                    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                  />
                )}
                <span className="selector-label">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="prices">
        {plans.map((plan, index) => (
          <motion.article
            key={plan.name}
            animate={reduceMotion ? undefined : { y: usd ? -2 : 0 }}
            transition={{ duration: 0.32, delay: reduceMotion ? 0 : index * 0.05, ease }}
          >
            {hasToggled && !reduceMotion && (
              <motion.span
                key={`sheen-${usd}`}
                className="price-sheen"
                initial={{ x: "-120%", opacity: 0 }}
                animate={{ x: "120%", opacity: [0, 0.55, 0] }}
                transition={{ duration: 0.65, delay: index * 0.06, ease }}
                aria-hidden="true"
              />
            )}
            <h3>{plan.name}</h3>
            <p>{plan.description}</p>
            <div className="amount">
              <span className="amount-inner">
                <AnimatedPrice price={plan.price} usd={usd} />
              </span>{" "}
              <small>/ project</small>
            </div>
            <ul>
              {plan.features.map((feature) => (
                <li key={feature}><Check size={17} /> {feature}</li>
              ))}
            </ul>
            <Link className="pill" href={`/contact?plan=${plan.name}&currency=${usd ? "USD" : "INR"}`}>
              Get started <ArrowUpRight size={18} />
            </Link>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
