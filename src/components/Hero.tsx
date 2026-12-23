import { ArrowDownRight, Github, Linkedin } from "lucide-react";
import { profiles } from "@/lib/studio";
import Portrait from "./portrait/Portrait";

const services = ["Web Development", "Mobile Apps", "AI Automation", "Browser Extensions", "Data Analytics"];

export default function Hero() {
  return (
    <>
      <section className="hero" aria-labelledby="intro">
        <div className="frame hero-inner">
          <div className="intro">
            <p className="availability mono"><span />Available for work</p>
            <h1 id="intro">Prince<br />Singh<span className="full-stop">.</span></h1>
            <p className="summary">
              Full-stack developer &amp; founder of <a href="#about">ByteWolf</a>.
              <br className="desktop-break" /> I build websites, mobile apps, and AI tools.
            </p>
            <div className="hero-links">
              <a href="#work" className="pill blue">View my work <ArrowDownRight size={21} /></a>
              <a href={profiles.github} className="round-link" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github /></a>
              <a href={profiles.linkedin} className="round-link" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin /></a>
            </div>
          </div>
          <Portrait />
        </div>
      </section>
      <div className="services-band">
        <div className="ticker">
          {[0, 1, 2].map(n => (
            <div key={n} aria-hidden={n !== 0}>
              {services.map(service => (
                <span key={service}>
                  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="5.5" aria-hidden="true">
                    <path d="M16 0v32M0 16h32M4.7 4.7l22.6 22.6M4.7 27.3 27.3 4.7"/>
                  </svg>{service}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
