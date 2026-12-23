"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Mail, MessageCircle, ArrowUpRight } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { profiles, plans, formatPrice } from "@/lib/studio";
import FAQ from "@/components/FAQ";

export default function Contact() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState<"Gmail" | "WhatsApp">("Gmail");
  const [draft, setDraft] = useState<{ channel: "Gmail" | "WhatsApp"; url: string } | null>(null);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const plan = plans.find((item) => item.name === query.get("plan"));
    if (plan) {
      const price = formatPrice(plan.price, query.get("currency") === "USD");
      setSubject(`${plan.name} plan inquiry`);
      setMessage(`I’m interested in the ${plan.name} plan (${price} per project). Please share the next steps.`);
    }
  }, []);

  function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const submitterChannel = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    const chosen: "Gmail" | "WhatsApp" =
      submitterChannel === "WhatsApp" || (submitterChannel !== "Gmail" && channel === "WhatsApp")
        ? "WhatsApp"
        : "Gmail";
    const text = `Hi Prince,\n\n${message.trim()}\n\n${data.get("name")}\n${data.get("email")}`;
    const destination =
      chosen === "Gmail"
        ? `https://mail.google.com/mail/?view=cm&to=${profiles.email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
        : `${profiles.whatsapp}?text=${encodeURIComponent(subject + "\n\n" + text)}`;
    window.open(destination, "_blank", "noopener,noreferrer");
    setDraft({ channel: chosen, url: destination });
  }

  return (
    <Layout>
      <section className="frame contact">
        <div className="contact-copy">
          <p className="availability mono"><span /> Available for work</p>
          <h1 className="page-title">Let’s talk<span>.</span></h1>
          <p>Tell me what you’re building and when you’d like to launch. I usually reply within two business days.</p>
          <a className="text-link" href={`mailto:${profiles.email}`}>{profiles.email} <ArrowUpRight /></a>
          <a className="text-link" href={profiles.whatsapp} target="_blank" rel="noopener noreferrer">+91 82921 79091 <ArrowUpRight /></a>
          <div className="contact-social">
            <a href={profiles.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={profiles.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
        <form onSubmit={compose} onChange={() => setDraft(null)} className="inquiry">
          <div className="inquiry-row">
            <label>Your name<input name="name" autoComplete="name" required maxLength={200} placeholder="Name" /></label>
            <label>Email<input name="email" autoComplete="email" type="email" required maxLength={254} placeholder="you@company.com" /></label>
          </div>
          <label>Subject<input name="subject" placeholder="Website, app, automation…" required maxLength={500}
            value={subject} onChange={(event) => setSubject(event.target.value)} /></label>
          <label>Project details<textarea name="message" placeholder="What do you have in mind?" rows={4}
            value={message} onChange={(event) => setMessage(event.target.value)} required maxLength={10000} /></label>
          <div className="inquiry-actions">
            <button type="submit" className="pill blue" value="Gmail" onClick={() => setChannel("Gmail")}>
              <Mail size={18} /> Gmail
            </button>
            <button type="submit" className="pill" value="WhatsApp" onClick={() => setChannel("WhatsApp")}>
              <MessageCircle size={18} /> WhatsApp
            </button>
          </div>
          <p role="status">
            {draft ? (
              <>
                Review and send your message in{" "}
                <a href={draft.url} target="_blank" rel="noopener noreferrer" className="underline">
                  {draft.channel}
                </a>
                .
              </>
            ) : (
              "Choose where to review and send your message."
            )}
          </p>
        </form>
      </section>
      <FAQ />
    </Layout>
  );
}
