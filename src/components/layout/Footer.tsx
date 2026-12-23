import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import Brand from "./Brand";
import { profiles } from "@/lib/studio";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="frame">
        <div className="footer-main">
          <div>
            <Brand silver />
            <p>Based in India.<br />Working worldwide.</p>
          </div>
          <nav aria-label="Explore">
            <Link href="/portfolio">Work</Link>
            <Link href="/studio">Studio</Link>
            <Link href="/#services">Services</Link>
            <Link href="/#pricing">Pricing</Link>
            <Link href="/journal">Journal</Link>
          </nav>
          <nav aria-label="Social media">
            <a href={profiles.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15} /></a>
            <a href={profiles.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={15} /></a>
            <a href={profiles.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={15} /></a>
          </nav>
          <div>
            <Link href="/contact" className="footer-talk">Let’s talk <ArrowUpRight /></Link>
            <a href={`mailto:${profiles.email}`}>{profiles.email}</a>
          </div>
        </div>
        <div className="footer-end">
          <span>© {Math.max(2027, new Date().getFullYear())} ByteWolf</span>
          <a href="#top">Back to top <ArrowUp size={16} /></a>
        </div>
      </div>
    </footer>
  );
}
