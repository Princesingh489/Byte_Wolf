import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Calendar, ArrowUpRight } from "lucide-react";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { profiles } from "@/lib/studio";

const times = ["10:00 AM", "12:00 PM", "03:00 PM", "06:00 PM"];
const services = ["Website development", "Mobile app", "Browser extension", "AI automation", "Data analytics"];
const prompts = [
  "Have a project in mind?",
  "Ready to ship faster?",
  "Got an idea to build?",
  "Need a sharp redesign?",
];
const ease = [0.22, 1, 0.36, 1] as const;

export default function BookingSection() {
  const [status, setStatus] = useState<"form" | "sending" | "sent" | "error">("form");
  const [details, setDetails] = useState("");
  const [today, setToday] = useState("");
  const [promptIndex, setPromptIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || paused) return;
    const id = window.setInterval(() => {
      setPromptIndex((i) => (i + 1) % prompts.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [reduceMotion, paused]);

  async function requestCall(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const message = `${fields.service} on ${fields.date} at ${fields.time} IST`;
    const request = { ...fields, subject: "ByteWolf discovery call", message };
    setDetails(`Hi Prince, I’d like to discuss ${message}.\n${fields.name}\n${fields.email}`);
    setStatus("sending");
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${profiles.email}`, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(request), signal: AbortSignal.timeout(12000),
      });
      if (!response.ok || String((await response.json()).success) !== "true") throw new Error();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const activePrompt = prompts[promptIndex];
  const words = activePrompt.split(" ");

  return (
    <section
      className="book-call"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="frame heading-row">
        <div className="book-headline-slot" aria-live="off">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h2
              key={activePrompt}
              className="book-headline"
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              exit={reduceMotion ? undefined : "exit"}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.055 } },
                exit: { transition: { staggerChildren: 0.025, staggerDirection: -1 } },
              }}
            >
              {words.map((word, idx) => (
                <span key={`${word}-${idx}`} className="book-word-mask">
                  <motion.span
                    className="book-word"
                    variants={{
                      hidden: { opacity: 0, y: "0.75em", filter: "blur(8px)" },
                      visible: {
                        opacity: 1,
                        y: "0em",
                        filter: "blur(0px)",
                        transition: { duration: 0.48, ease },
                      },
                      exit: {
                        opacity: 0,
                        y: "-0.55em",
                        filter: "blur(6px)",
                        transition: { duration: 0.28, ease },
                      },
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </motion.h2>
          </AnimatePresence>
        </div>
        <Dialog onOpenChange={open => {
          if (open) {
            setToday(format(new Date(), "yyyy-MM-dd"));
            if (status !== "sending") setStatus("form");
          }
        }}>
          <DialogTrigger className="pill">Book a call <Calendar size={19}/></DialogTrigger>
          <DialogContent className="call-modal" data-lenis-prevent>
            <DialogTitle>Book a discovery call</DialogTitle>
            <DialogDescription>Choose a time in India Standard Time. I’ll confirm the slot by email.</DialogDescription>
            {status === "sent" ? <p role="status">Request sent. Look out for my confirmation by email.</p> : (
              <form onSubmit={requestCall} className="inquiry">
                <label>Name<input name="name" autoComplete="name" required maxLength={200} /></label>
                <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
                <label>Service<select name="service">{services.map(service => <option key={service}>{service}</option>)}</select></label>
                <div className="call-date">
                  <label>Date<input name="date" type="date" min={today} required /></label>
                  <label>Time (IST)<select name="time">{times.map(time => <option key={time}>{time}</option>)}</select></label>
                </div>
                <button type="submit" className="pill blue" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Request a call"} <ArrowUpRight size={18}/>
                </button>
                {status === "error" && <p role="alert">I couldn’t receive your request. Try again or use one of the links below.</p>}
              </form>
            )}
            {(status === "sent" || status === "error") && (
              <div className="contact-social">
                <a href={`${profiles.whatsapp}?text=${encodeURIComponent(details)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                <a href={`https://mail.google.com/mail/?view=cm&to=${profiles.email}&su=Discovery%20call&body=${encodeURIComponent(details)}`} target="_blank" rel="noreferrer">Gmail</a>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
