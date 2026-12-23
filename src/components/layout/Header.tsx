"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Brand from "./Brand";
import { smoothScrollTo } from "@/lib/scroll";

const links = [
  { href: "/", label: "Home", section: "top" },
  { href: "/portfolio", label: "Work" },
  { href: "/#services", label: "Services", section: "services" },
  { href: "/#about", label: "About", section: "about" },
  { href: "/journal", label: "Journal" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [inFooter, setInFooter] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("top");
  const navLockUntil = useRef(0);

  useEffect(() => {
    const updateScrollState = () => {
      setScrolled(window.scrollY > 40);
      if (pathname !== "/" || performance.now() < navLockUntil.current) return;
      const probeY = window.scrollY + Math.min(window.innerHeight * 0.35, 280);
      const aboutEl = document.getElementById("about");
      const servicesEl = document.getElementById("services");

      if (aboutEl && probeY >= aboutEl.offsetTop) {
        setActiveSection("about");
      } else if (servicesEl && probeY >= servicesEl.offsetTop) {
        setActiveSection("services");
      } else {
        setActiveSection("top");
      }
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [pathname]);

  // Hide the pinned dark wolf cleanly once the footer (with its own silver wolf) is visible
  useEffect(() => {
    const footer = document.querySelector(".site-footer");
    if (!footer) {
      setInFooter(false);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInFooter(entry.isIntersecting),
      { threshold: 0.08 },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        document.getElementById("menu-toggle")?.focus();
      }
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [open]);

  function isLinkActive(link: (typeof links)[number]) {
    if (pathname === "/") {
      return link.section === activeSection;
    }
    if (link.href === "/" || link.section) return false;
    return pathname === link.href || pathname?.startsWith(link.href + "/");
  }

  return (
    <header
      className="masthead"
      data-footer={inFooter}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="frame masthead-inner">
        <span className="brand-slot" aria-hidden="true" />
        <Brand compact={scrolled} />
        <button
          type="button"
          id="menu-toggle"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="navigation"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" aria-label="Main" data-open={open}>
          {links.map((link) => {
            const active = isLinkActive(link);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  setOpen(false);
                  if (pathname === "/" && link.section) {
                    event.preventDefault();
                    navLockUntil.current = performance.now() + 950;
                    setActiveSection(link.section);
                    smoothScrollTo(link.section);
                  }
                }}
              >
                <span className="nav-label">{link.label}</span>
                {active && (
                  <motion.span
                    layoutId="nav-active-dot"
                    className="nav-dot"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>
        <Link href="/contact" prefetch className="pill talk">
          Let’s talk <ArrowUpRight size={18} />
        </Link>
      </div>
    </header>
  );
}
