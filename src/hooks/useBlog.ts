import { useQuery } from "@tanstack/react-query";
import { hasSupabase, supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import pricePingImg from "@/assets/price-ping.jpg";
import aiDocQaImg from "@/assets/ai-doc-qa.jpg";
import supplyChainImg from "@/assets/supply-chain.jpg";
import ecommerceAnalyticsImg from "@/assets/ecommerce-analytics.jpg";
import guruEngineeringImg from "@/assets/guru-engineering.jpg";
import gyanJyotiImg from "@/assets/gyan-jyoti.jpg";

export type JournalEntry = Tables<"blog"> & {
  topic: "AI & Agents" | "Design & UX" | "Engineering" | "Product & Growth" | "Data & Systems";
  author?: string;
  issue?: string;
};

const COVERS = {
  ai: aiDocQaImg.src,
  ext: pricePingImg.src,
  sys: supplyChainImg.src,
  data: ecommerceAnalyticsImg.src,
  app: guruEngineeringImg.src,
  web: gyanJyotiImg.src,
};

function inferTopic(post: Tables<"blog">): JournalEntry["topic"] {
  const s = `${post.slug} ${post.title}`.toLowerCase();
  if (/(agent|prompt|context|llm|model|spec-driven|harness|rag|ocr|netmiko|ai)/.test(s)) return "AI & Agents";
  if (/(ux|design|brutal|type|glass|motion|school|parents|ui)/.test(s)) return "Design & UX";
  if (/(data|dashboard|sql|local-first|eval|mcp|security|logistics|9994|profit|orders)/.test(s)) return "Data & Systems";
  if (/(pricing|studio|agency|seo|mx|extension|priceping|saas|growth)/.test(s)) return "Product & Growth";
  return "Engineering";
}

const FALLBACK_JOURNALS: JournalEntry[] = [
  {
    id: "building-priceping-18-stores",
    slug: "building-priceping-18-stores",
    topic: "Product & Growth",
    author: "Prince Kumar Singh",
    issue: "01",
    title: "How We Built PricePing to Outsmart Fake Online Sales Across 18+ Indian Stores",
    excerpt: "Tired of jumping between Amazon, Flipkart, Myntra, Blinkit, and Zepto before every checkout? Here is the full story of turning one nagging frustration into priceping.store.",
    thumbnail_url: COVERS.ext,
    publish_date: "2027-01-04",
    read_time: 8,
    created_at: "2027-01-04T00:00:00Z",
    updated_at: "2027-01-04T00:00:00Z",
    content: `<p>It started with a pair of sneakers and a 40% “Mega Sale” banner that smelled suspiciously familiar. Twenty minutes and nine browser tabs later — Amazon India, Flipkart, Myntra, Ajio, Nykaa, Croma, Meesho, Blinkit, Zepto — the exact same item was sitting ₹900 cheaper on a store nobody had checked first, and it had been even cheaper three weeks earlier before the “sale” started.</p>
<blockquote>“Online shoppers don’t lack discounts. They lack memory. PricePing was built to give Indian shoppers instant memory across 18+ stores.”</blockquote>
<h2>The moment a habit became a product</h2>
<p>Every Indian shopper knows the tab-juggling ritual by heart. E-commerce stores change prices silently by hour, city, and festival countdown, while quick-commerce apps like Blinkit and Zepto compete on speed rather than transparent history. What started as a quick personal script to check whether a deal was actually real quickly grew into a simple conviction: <strong>one search bar should tell you the truth before you tap Buy Now.</strong></p>
<h2>How PricePing actually works under the hood</h2>
<p>Instead of building a bloated coupon directory full of expired promo codes, we engineered <strong>priceping.store</strong> around three focused pillars that solve real buying anxiety in seconds:</p>
<ul><li><strong>Multi-store real-time comparison:</strong> One search queries and normalizes live listings across 18+ Indian e-commerce and quick-commerce platforms — from Amazon India and Flipkart to Myntra, Ajio, Nykaa, Croma, Meesho, Blinkit, and Zepto.</li><li><strong>Paste-a-link price tracking:</strong> Drop any product link and PricePing watches it quietly in the background, firing an automated price-drop alert the moment it dips below your target.</li><li><strong>Verified price history:</strong> Clean historical trend charts expose inflated MRPs immediately, letting shoppers distinguish a genuine all-time low from a dressed-up weekend banner.</li></ul>
<h2>Designing for five-second decisions</h2>
<p>A price checker fails the instant it feels slower than opening two apps manually. Every layout choice on PricePing prioritizes scannability on mobile first: bold lowest-price badges, clean store attribution, instant search feedback, and zero pop-up clutter obscuring the numbers.</p>
<h2>What building it taught me</h2>
<p>Real products are rarely born in brainstorming decks. They come from paying attention to the tiny friction you encounter three times a week — and refusing to let it stay annoying. PricePing started as a personal defense mechanism against fake sales; today it helps shoppers across India buy smarter with calm, verified data.</p>`,
  },
  {
    id: "digitizing-400-industrial-plants-flutter",
    slug: "digitizing-400-industrial-plants-flutter",
    topic: "Engineering",
    author: "Prince Kumar Singh",
    issue: "02",
    title: "Putting 400+ Industrial Plants Into a Pocket: The Guru Engineering Two-App Story",
    excerpt: "When a machinery pioneer established in 1989 needed to modernize spare-parts orders and turnkey plant inquiries, we engineered a clean Flutter two-app architecture.",
    thumbnail_url: COVERS.app,
    publish_date: "2026-12-28",
    read_time: 8,
    created_at: "2026-12-28T00:00:00Z",
    updated_at: "2026-12-28T00:00:00Z",
    content: `<p>Not every inspiring software story happens in a glass office in Bengaluru. Some of the most meaningful engineering problems sit on loud factory floors in Hajipur — where a single stopped machine can stall an entire day’s production while an operator flips through a greasy paper catalog trying to read a spare-part code over a phone call.</p>
<blockquote>“When software replaces a frantic 20-minute phone call with a calm two-tap order, nobody asks what framework you used — they just feel the relief.”</blockquote>
<h2>Respecting a legacy built since 1989</h2>
<p>Guru Engineering Machinery wasn’t a fresh startup chasing vanity downloads. Established in 1989 with more than <strong>400+ installed industrial plants</strong>, they already had deep customer trust and complex machinery lines. The challenge was making decades of real industrial expertise feel effortless on a smartphone — for both first-time buyers evaluating a turnkey plant and returning factory owners needing replacement parts fast.</p>
<h2>Why we split it into two Flutter apps</h2>
<p>Cramming heavy administrative controls into the customer app creates bloat, confusion, and security risks. Using <strong>Flutter Clean Architecture</strong>, we built two purpose-built companions sharing clean domain logic:</p>
<ul><li><strong>The Customer App:</strong> Fast mobile catalog covering 12+ industrial machinery models, detailed technical specs, turnkey plant ROI insights, and a streamlined 1-tap Spare Parts Finder.</li><li><strong>The Executive Admin App:</strong> Clean summary KPI cards, live order tracking, status updates, and inquiry triage so management can monitor business health from anywhere without opening a laptop.</li></ul>
<h2>Clean Architecture paid off immediately</h2>
<p>Separating presentation, business logic, and data layers meant both apps shared predictable models, stayed snappy on mid-range Android phones used across India, and could evolve independently whenever a new machine line or pricing sheet arrived.</p>
<h2>The real win</h2>
<p>Modernizing a legacy manufacturing business isn’t about slapping flashy animations onto a brochure. It’s about listening to how engineers actually talk, shortening the distance between a question and a part number, and giving a 35-year-old company tools built for its next 35 years.</p>`,
  },
  {
    id: "rag-document-qa-with-ocr-citations",
    slug: "rag-document-qa-with-ocr-citations",
    topic: "AI & Agents",
    author: "Prince Kumar Singh",
    issue: "03",
    title: "Teaching a Stack of Messy PDFs to Answer Back With Receipts",
    excerpt: "Inside AI_Document_Q-A_System: combining OCR, FAISS vector search, LangChain, and Google Gemini so teams stop drowning in 100-page manuals.",
    thumbnail_url: COVERS.ai,
    publish_date: "2026-12-22",
    read_time: 8,
    created_at: "2026-12-22T00:00:00Z",
    updated_at: "2026-12-22T00:00:00Z",
    content: `<p>Every growing business has a quiet graveyard of PDFs: supplier contracts, compliance manuals, SOP binders, and scanned invoices nobody has time to read end-to-end. You know the exact clause you need is buried somewhere on page 74 — you just have no idea which folder it lives in.</p>
<blockquote>“An AI answer without a source citation is just a rumor with good grammar. Real trust begins the moment it points to the exact page.”</blockquote>
<h2>Why plain text extraction wasn’t enough</h2>
<p>When I built <strong>AI_Document_Q-A_System</strong>, the first real-world test humbled the naive pipeline immediately: half of real office documents aren’t clean searchable PDFs at all. They are tilted phone photos, legacy scanned tables, and stamped letters. Integrating <strong>OCR directly into the ingestion pipeline</strong> unlocked documents that ordinary search tools treated as blank rectangles.</p>
<h2>Anatomy of the RAG pipeline</h2>
<p>Instead of dumping entire PDFs into a prompt and praying, the system runs a disciplined Retrieval-Augmented Generation loop:</p>
<ul><li><strong>Ingestion & OCR:</strong> Clean text extraction across uploaded PDFs and scanned images, chunked intelligently so paragraphs and clauses stay intact.</li><li><strong>Semantic indexing with FAISS:</strong> Every chunk is embedded into vector space so questions match <em>meaning</em>, not just brittle exact keywords.</li><li><strong>Grounded synthesis via LangChain & Google Gemini:</strong> Only the highest-signal retrieved passages reach the model, instructing it to synthesize crisp answers anchored strictly to source references.</li><li><strong>Lightweight local-friendly interface:</strong> Python, Streamlit, and SQLite keep deployment fast, transparent, and easy for teams to run privately.</li></ul>
<h2>The design decision that changed everything</h2>
<p>We forced every response to earn its keep with exact citations. That single constraint cut hallucinations dramatically, transformed skepticism into trust during demos, and turned AI from a novelty chatbox into a daily research partner.</p>
<h2>Takeaway for builders</h2>
<p>If you’re building document AI, don’t chase fancy agent loops first. Nail dirty inputs with OCR, guard your chunking quality, and always show your work. Receipts beat vibes every single time.</p>`,
  },
  {
    id: "cutting-logistics-delays-by-46-percent",
    slug: "cutting-logistics-delays-by-46-percent",
    topic: "Data & Systems",
    author: "Prince Kumar Singh",
    issue: "04",
    title: "Shaving 46% Off Traffic Delays With Clustering & Smarter Routes",
    excerpt: "How Python clustering algorithms, Scikit-learn, PyDeck, and Plotly turned chaotic fleet routes into ~12.5% lower delivery costs.",
    thumbnail_url: COVERS.sys,
    publish_date: "2026-12-16",
    read_time: 8,
    created_at: "2026-12-16T00:00:00Z",
    updated_at: "2026-12-16T00:00:00Z",
    content: `<p>Drive through any dense Indian city at 6 PM and you realize logistics isn’t just about trucks — it’s about math fighting chaos. One poorly sequenced stop sends a driver doubling back across three congested intersections, burning fuel, missing customer windows, and quietly eroding profit on every parcel.</p>
<blockquote>“You don’t need more trucks to deliver faster. Most fleets just need their stops to stop arguing with geography.”</blockquote>
<h2>From intuition dispatch to algorithmic routing</h2>
<p>In <strong>Supply-Chain-Logistics-Route-Optimization-Portal</strong>, the goal was simple to state and brutally practical to measure: lower fuel and delivery costs while cutting real-world traffic delays. Dispatchers were doing heroic mental gymnastics over spreadsheets; we wanted the math to do the heavy lifting so humans could focus on exceptions.</p>
<h2>How the optimization pipeline works</h2>
<ul><li><strong>Geographic clustering with Scikit-learn:</strong> Stops are grouped into tight, balanced zones so vehicles stay in coherent corridors instead of crisscrossing town.</li><li><strong>Route sequencing:</strong> Optimized path ordering trims deadhead mileage and avoids chronic congestion bottlenecks.</li><li><strong>Live visual clarity with PyDeck & Plotly:</strong> Instead of hiding results inside static tables, an interactive Streamlit portal maps fleet clusters, route geometry, and cost deltas side-by-side.</li></ul>
<h2>The numbers that spoke louder than slides</h2>
<p>Across the simulated optimization runs, smarter clustering and routing lowered estimated <strong>delivery costs by ~12.5%</strong> and reduced <strong>traffic-induced delays by ~46%</strong>. When margins are razor-thin, a double-digit cost drop isn’t an experiment — it’s the difference between struggling and scaling.</p>
<h2>Why visualization closes the loop</h2>
<p>Operators rarely trust a black-box algorithm until they can <em>see</em> why it chose Turn A over Turn B. Pairing Python analytics with interactive maps turned dry optimization math into a tool a dispatcher could understand in ten seconds flat.</p>`,
  },
  {
    id: "automating-cisco-juniper-with-netmiko",
    slug: "automating-cisco-juniper-with-netmiko",
    topic: "AI & Agents",
    author: "Prince Kumar Singh",
    issue: "05",
    title: "No More 2 AM SSH Windows: Building an AI Network Automation Dashboard",
    excerpt: "Managing Cisco, Juniper, and Nokia routers manually is an outage waiting to happen. Here is how Python, Flask, and Netmiko turned repetitive SSH work into one dashboard.",
    thumbnail_url: COVERS.sys,
    publish_date: "2026-12-10",
    read_time: 7,
    created_at: "2026-12-10T00:00:00Z",
    updated_at: "2026-12-10T00:00:00Z",
    content: `<p>Anyone who has ever pasted the wrong VLAN line into the wrong terminal window knows that cold stomach drop. Managing multi-vendor routers and switches — Cisco here, Juniper down the rack, Nokia on the edge — means switching syntax dialects at 2 AM while hoping one tired typo doesn’t take down an entire floor.</p>
<blockquote>“Network engineers shouldn’t spend their careers acting as human copy-paste machines between SSH terminals.”</blockquote>
<h2>Replacing fragile manual terminals</h2>
<p><strong>AI-Based-Network-System-Management-Tool</strong> was built to wrap repetitive multi-vendor infrastructure chores inside a calm, browser-based command center powered by <strong>Python, Flask, and Netmiko</strong>.</p>
<h2>What lives inside the platform</h2>
<ul><li><strong>Multi-vendor SSH orchestration:</strong> Netmiko handles vendor-specific prompts, session timing, and safe command execution across Cisco, Juniper, and Nokia hardware seamlessly.</li><li><strong>Template-driven configuration pushes:</strong> Standardized config updates deploy consistently across devices instead of relying on memory and raw terminal pastes.</li><li><strong>Automated backups & diagnostics:</strong> Scheduled backups protect golden configs while automated troubleshooting checks highlight bottlenecks before users start calling IT.</li><li><strong>Clean Flask web dashboard:</strong> Visibility and operational control live inside one approachable browser interface rather than twelve dark terminal tabs.</li></ul>
<h2>The real lesson from infrastructure tools</h2>
<p>Good automation doesn’t remove engineers from the loop — it removes the tedious, error-prone chores that exhaust them, reserving human focus for architecture and tricky edge cases.</p>`,
  },
  {
    id: "turning-9994-orders-into-profit-clarity",
    slug: "turning-9994-orders-into-profit-clarity",
    topic: "Data & Systems",
    author: "Prince Kumar Singh",
    issue: "06",
    title: "Inside 9,994 Orders: Finding ₹2.86 Lakh in Profit Inside Raw E-Commerce Chaos",
    excerpt: "Revenue looks impressive until discounts quietly eat your margin. A walkthrough of turning messy CSV exports into a clear executive analytics pipeline.",
    thumbnail_url: COVERS.data,
    publish_date: "2026-12-04",
    read_time: 7,
    created_at: "2026-12-04T00:00:00Z",
    updated_at: "2026-12-04T00:00:00Z",
    content: `<p>Most e-commerce founders can tell you their total sales figure instantly — and pause awkwardly when you ask which product category actually makes money after discounts and regional shipping. Big top-line revenue is intoxicating; raw margin truth is where real businesses are built.</p>
<blockquote>“Sales feed the ego. Profit margins tell you which road actually leads forward.”</blockquote>
<h2>Walking the four-step analytics pipeline</h2>
<p>In <strong>E-commerce-Analytics-Dashboard</strong>, I built an end-to-end solution transforming <strong>9,994 raw orders</strong> into crisp executive clarity — covering <strong>₹22,97,201 in total sales</strong> and <strong>₹2,86,397 in total profit</strong>:</p>
<ul><li><strong>1. Data Extraction:</strong> Pulling raw transactional exports cleanly into repeatable notebooks rather than manually copying columns every Monday.</li><li><strong>2. Cleaning & Preprocessing:</strong> Catching missing fields, inconsistent categories, malformed dates, and duplicate rows before a single chart is drawn.</li><li><strong>3. Exploratory Data Analysis (EDA):</strong> Slicing performance by region, sub-category, discount tier, and shipping mode to expose silent profit leaks.</li><li><strong>4. Visualization & Reporting:</strong> Translating SQL aggregations and Python analysis into uncluttered BI views a founder can read in under sixty seconds.</li></ul>
<h2>The insight that surprised everyone</h2>
<p>Top-selling items aren’t always your best earners. Breaking data down by margin per region exposed pockets where heavy discounting spiked order volume while actively dragging down net profit — proving why spreadsheets stop scaling the moment your catalog grows.</p>`,
  },
  {
    id: "redesigning-school-admissions-for-parents",
    slug: "redesigning-school-admissions-for-parents",
    topic: "Design & UX",
    author: "Prince Kumar Singh",
    issue: "07",
    title: "Designing a School Website Parents Actually Trust on a Phone",
    excerpt: "Most school websites bury admission steps under broken PDFs and blinking marquees. Here is how Gyan Jyoti Vidyalaya flipped the script with mobile-first calm.",
    thumbnail_url: COVERS.web,
    publish_date: "2026-11-28",
    read_time: 6,
    created_at: "2026-11-28T00:00:00Z",
    updated_at: "2026-11-28T00:00:00Z",
    content: `<p>Picture a parent at 9 PM on a mid-range smartphone trying to choose the right school for their child. What they usually find is tragic: slow carousels, unreadable PDF circulars, outdated photos, and zero obvious button to ask a single honest question.</p>
<blockquote>“Trust isn’t earned with giant banners. It’s earned the second a worried parent finds the exact answer they needed in ten seconds.”</blockquote>
<h2>Building Gyan Jyoti Vidyalaya mobile-first</h2>
<p>Every section of <strong>gyan-jyoti-vidyalaya.netlify.app</strong> was mapped around real questions parents ask during admission season — not what administrators traditionally shove onto homepages:</p>
<ul><li><strong>Frictionless Admissions & Inquiry Flow:</strong> Clear “Apply Now” CTAs, prominent admission notices, and 1-click WhatsApp & call buttons right inside thumb reach.</li><li><strong>Multi-Campus & Facilities Clarity:</strong> Structured, photo-led walkthroughs of academics, science labs, sports grounds, and campus life.</li><li><strong>Organized Mandatory Disclosure:</strong> Compliance documents placed cleanly in one predictable hub for both parents and regulatory checks.</li><li><strong>Instant Speed:</strong> Lightweight HTML/CSS/JS architecture deployed on Netlify so pages snap open reliably even on patchy mobile data.</li></ul>
<h2>Design lesson that applies everywhere</h2>
<p>Whether you’re launching a SaaS tool or a neighborhood school, great design removes anxiety. Make the next step obvious, load fast on ordinary phones, and respect the person holding the screen.</p>`,
  },
  {
    id: "context-engineering-over-prompting",
    slug: "context-engineering-over-prompting",
    topic: "AI & Agents",
    author: "Prince Kumar Singh",
    issue: "08",
    title: "Context Engineering Replaced Prompt Engineering",
    excerpt: "Clever wording stopped being the moat. Winning AI products obsess over what enters the context window — and what stays out.",
    thumbnail_url: COVERS.ai,
    publish_date: "2026-11-21",
    read_time: 6,
    created_at: "2026-11-21T00:00:00Z",
    updated_at: "2026-11-21T00:00:00Z",
    content: `<p>For two years, teams treated AI quality as a phrasing problem. That era is quietly over. Modern production systems engineer context as a live memory budget across four disciplined operations.</p><blockquote>“The difference between a flaky demo and dependable software is rarely the adjective in the prompt — it is the signal density of the context.”</blockquote><h2>The four levers of context</h2><ul><li><strong>Write:</strong> Persist decisions in structured files or schemas instead of burying them in chat transcripts.</li><li><strong>Select:</strong> Use hybrid retrieval so the model sees the exact three paragraphs it needs, never fifty pages.</li><li><strong>Compress:</strong> Summarize tool outputs aggressively before feeding them back into the loop.</li><li><strong>Isolate:</strong> Delegate noisy lookups to short-lived sub-agents and return only clean conclusions.</li></ul><h2>Impact on latency and cost</h2><p>Treating context as finite immediately cuts latency, lowers token spend, and keeps answers consistent across long sessions.</p>`,
  },
  {
    id: "tactile-brutalism-anti-template",
    slug: "tactile-brutalism-anti-template",
    topic: "Design & UX",
    author: "Prince Kumar Singh",
    issue: "09",
    title: "Tactile Brutalism & the Rebellion Against AI Templates",
    excerpt: "As generative UI floods the web with identical blurred cards, standout brands are returning to sharp hairlines, bold type, and physical grain.",
    thumbnail_url: COVERS.web,
    publish_date: "2026-11-15",
    read_time: 5,
    created_at: "2026-11-15T00:00:00Z",
    updated_at: "2026-11-15T00:00:00Z",
    content: `<p>Open ten startup sites this week and you’ll see the same violet gradient and floating glass card. Taste is cheap to imitate — which makes unmistakable human craft wildly valuable again.</p><blockquote>“When everything looks smoothly generated, a crisp 1px rule and real restraint feel luxuriously expensive.”</blockquote><h2>Signals of human authorship</h2><ul><li><strong>Hairline structure:</strong> Let spacing and single-pixel borders carry hierarchy instead of stacked shadows.</li><li><strong>Honest imagery:</strong> Real founder portraits and real product screens beat stock mockups every time.</li><li><strong>Editorial pacing:</strong> Quiet negative space makes the few bold moments hit twice as hard.</li></ul>`,
  },
  {
    id: "spec-driven-development-2027",
    slug: "spec-driven-development-2027",
    topic: "Engineering",
    author: "Prince Kumar Singh",
    issue: "10",
    title: "Spec-Driven Development: When Markdown Becomes the Source of Truth",
    excerpt: "High-velocity engineering teams review crisp architectural specs before a single line of generated code ever hits a branch.",
    thumbnail_url: COVERS.sys,
    publish_date: "2026-11-08",
    read_time: 6,
    created_at: "2026-11-08T00:00:00Z",
    updated_at: "2026-11-08T00:00:00Z",
    content: `<p>Code is fast to produce now — which makes ambiguity the most expensive bug in the room.</p><blockquote>“In an agent-assisted workflow, a sloppy spec doesn’t slow you down by an hour; it builds the wrong system in three minutes.”</blockquote><h2>What a living spec includes</h2><ul><li><strong>Explicit contracts:</strong> Data shapes, error responses, and failure modes written unambiguously.</li><li><strong>Guardrails:</strong> Clear boundaries on what must never break or change.</li><li><strong>Verification checks:</strong> Every requirement maps directly to a testable outcome.</li></ul>`,
  },
  {
    id: "deterministic-gates-stochastic-code",
    slug: "deterministic-gates-stochastic-code",
    topic: "Engineering",
    author: "Prince Kumar Singh",
    issue: "11",
    title: "Deterministic Gates for Stochastic Code",
    excerpt: "Pair fast AI code generators with ruthless type checks, integration tests, and automated guardrails that never blink.",
    thumbnail_url: COVERS.app,
    publish_date: "2026-11-02",
    read_time: 5,
    created_at: "2026-11-02T00:00:00Z",
    updated_at: "2026-11-02T00:00:00Z",
    content: `<p>Probabilistic tools excel at exploring solutions and struggle to guarantee invariants. Shipping fast safely means wrapping every stochastic step inside deterministic verification gates.</p><h2>The three-gate pipeline</h2><ul><li><strong>Static gate:</strong> Strict TypeScript, schema validation, and lint rules catch structural bugs immediately.</li><li><strong>Behavioral gate:</strong> End-to-end tests verify real user flows across UI, API, and database.</li><li><strong>Security gate:</strong> Dependency audits and boundary checks catch silent vulnerabilities early.</li></ul>`,
  },
  {
    id: "agentic-ux-canvases",
    slug: "agentic-ux-canvases",
    topic: "Design & UX",
    author: "Prince Kumar Singh",
    issue: "12",
    title: "Agentic UX: Designing Canvases Instead of Rigid Funnels",
    excerpt: "Users are tired of clicking through seven static screens. Modern interfaces respond with adaptive workbenches built around intent.",
    thumbnail_url: COVERS.ext,
    publish_date: "2026-10-26",
    read_time: 5,
    created_at: "2026-10-26T00:00:00Z",
    updated_at: "2026-10-26T00:00:00Z",
    content: `<p>Traditional SaaS forced humans to think like database operators. Agentic UX flips the contract: state the outcome, and the interface rearranges into the exact canvas needed.</p><h2>Rules for calm agentic UI</h2><ul><li><strong>Show, don’t narrate:</strong> Surface structured diffs, previews, and toggles instead of chat walls.</li><li><strong>Keep escape hatches visible:</strong> Every automated move deserves a crisp undo or manual override.</li></ul>`,
  },
  {
    id: "machine-experience-mx-seo",
    slug: "machine-experience-mx-seo",
    topic: "Product & Growth",
    author: "Prince Kumar Singh",
    issue: "13",
    title: "Machine Experience (MX): Optimizing Websites for AI Readers",
    excerpt: "Human visitors share your site with answer engines and autonomous agents. Semantic clarity now drives discovery and trust.",
    thumbnail_url: COVERS.data,
    publish_date: "2026-10-19",
    read_time: 5,
    created_at: "2026-10-19T00:00:00Z",
    updated_at: "2026-10-19T00:00:00Z",
    content: `<p>Search no longer ends at ten blue links. Answer engines summarize and recommend brands before a visitor ever opens your homepage.</p><h2>Design for humans and machines</h2><ul><li><strong>Clear semantic HTML:</strong> Real headings, structured metadata, and explicit service specs.</li><li><strong>Direct positioning:</strong> State who you serve and how to start within five seconds.</li></ul>`,
  },
  {
    id: "harness-engineering-coding-agents",
    slug: "harness-engineering-coding-agents",
    topic: "AI & Agents",
    author: "Prince Kumar Singh",
    issue: "14",
    title: "Harness Engineering: How Better Sandboxes Beat Bigger Models",
    excerpt: "Swapping models yields incremental gains. Designing cleaner tools, error output, and feedback loops multiplies reliability.",
    thumbnail_url: COVERS.sys,
    publish_date: "2026-10-12",
    read_time: 6,
    created_at: "2026-10-12T00:00:00Z",
    updated_at: "2026-10-12T00:00:00Z",
    content: `<p>Two engineers running the exact same model routinely get wildly different outcomes. The secret variable is almost always the harness wrapped around it.</p><blockquote>“Clear error output is worth a million extra parameters.”</blockquote><h2>Build tighter feedback loops</h2><p>Return concise stack traces, scoped diffs, and targeted tests so systems self-correct in one turn instead of spiraling for ten.</p>`,
  },
  {
    id: "small-language-models-production",
    slug: "small-language-models-production",
    topic: "AI & Agents",
    author: "Prince Kumar Singh",
    issue: "15",
    title: "Why Small, Boring Models Are Winning Production AI",
    excerpt: "Routing classification, extraction, and triage to specialized small models slashes latency to milliseconds and protects margins.",
    thumbnail_url: COVERS.ai,
    publish_date: "2026-10-05",
    read_time: 5,
    created_at: "2026-10-05T00:00:00Z",
    updated_at: "2026-10-05T00:00:00Z",
    content: `<p>Calling a frontier reasoning model to classify a two-line ticket is chartering a helicopter to cross the street.</p><h2>Tiered model routing</h2><ul><li><strong>Sub-200ms UX:</strong> Small models handle autocomplete, routing, and tagging instantaneously.</li><li><strong>Healthy margins:</strong> Costs stay predictable even as usage jumps tenfold.</li></ul>`,
  },
  {
    id: "kinetic-type-first-heroes",
    slug: "kinetic-type-first-heroes",
    topic: "Design & UX",
    author: "Prince Kumar Singh",
    issue: "16",
    title: "Why Viewport Typography Replaced Stock Hero Photos",
    excerpt: "Expressive display type loads instantaneously, scales razor-sharp at 4K, and carries more character than any generic banner.",
    thumbnail_url: COVERS.web,
    publish_date: "2026-09-28",
    read_time: 4,
    created_at: "2026-09-28T00:00:00Z",
    updated_at: "2026-09-28T00:00:00Z",
    content: `<p>The heaviest asset on most slow websites is a stock banner nobody remembers.</p><h2>Zero-byte identity</h2><p>Pair tight display tracking with one bold accent color and calm negative space. Your load speed improves and your brand becomes unmistakable at a glance.</p>`,
  },
  {
    id: "liquid-glass-micro-interactions",
    slug: "liquid-glass-micro-interactions",
    topic: "Design & UX",
    author: "Prince Kumar Singh",
    issue: "17",
    title: "The Physics of Liquid Glass & Tactile Micro-Interactions",
    excerpt: "Great motion never begs for attention — it gives digital surfaces weight, refraction, and immediate physical feedback.",
    thumbnail_url: COVERS.ext,
    publish_date: "2026-09-21",
    read_time: 5,
    created_at: "2026-09-21T00:00:00Z",
    updated_at: "2026-09-21T00:00:00Z",
    content: `<p>Motion works best when you feel it before you notice it. Specular highlights and crisp springs guide focus without adding extra words.</p><h2>Principles of restraint</h2><ul><li><strong>Crisp springs:</strong> High stiffness with clean damping avoids sluggish wobble.</li><li><strong>Respect comfort:</strong> Always honor <code>prefers-reduced-motion</code>.</li></ul>`,
  },
  {
    id: "founder-led-studios-beat-agencies",
    slug: "founder-led-studios-beat-agencies",
    topic: "Product & Growth",
    author: "Prince Kumar Singh",
    issue: "18",
    title: "Why Small Founder-Led Studios Outship 30-Person Agencies",
    excerpt: "No account managers, no telephone game, no six-week kickoff decks — just direct decisions between builders and founders.",
    thumbnail_url: COVERS.app,
    publish_date: "2026-09-14",
    read_time: 4,
    created_at: "2026-09-14T00:00:00Z",
    updated_at: "2026-09-14T00:00:00Z",
    content: `<p>Projects rarely stall because coding is hard. They stall inside layers of translation between sales, managers, and juniors.</p><h2>Collapsing the feedback loop</h2><p>Direct collaboration turns ideas into clickable prototypes in days instead of quarters.</p>`,
  },
  {
    id: "prompt-injection-mcp-security",
    slug: "prompt-injection-mcp-security",
    topic: "Data & Systems",
    author: "Prince Kumar Singh",
    issue: "19",
    title: "Securing MCP Tools Against Prompt Injection in the Wild",
    excerpt: "Once AI systems read emails, query SQL, and call APIs, untrusted text becomes executable intent. Here is how to build safe boundaries.",
    thumbnail_url: COVERS.sys,
    publish_date: "2026-09-07",
    read_time: 6,
    created_at: "2026-09-07T00:00:00Z",
    updated_at: "2026-09-07T00:00:00Z",
    content: `<p>Giving an LLM live tools unlocks automation — and a new attack surface.</p><h2>Defense in depth</h2><ul><li><strong>Least-privilege tokens:</strong> Read-only access by default; explicit confirmation before destructive actions.</li><li><strong>Strict argument validation:</strong> Never execute unvalidated strings returned by a model.</li></ul>`,
  },
  {
    id: "local-first-hybrid-ai-apps",
    slug: "local-first-hybrid-ai-apps",
    topic: "Data & Systems",
    author: "Prince Kumar Singh",
    issue: "20",
    title: "Local-First & Hybrid AI: Zero-Latency Software Architecture",
    excerpt: "Combining instant local state and on-device inference with cloud compute delivers privacy, offline resilience, and blazing speed.",
    thumbnail_url: COVERS.data,
    publish_date: "2026-08-30",
    read_time: 6,
    created_at: "2026-08-30T00:00:00Z",
    updated_at: "2026-08-30T00:00:00Z",
    content: `<p>Users forgive a spinner once. They never forgive a sluggish daily tool.</p><h2>Network as sync, not blocker</h2><ul><li><strong>Instant local state:</strong> Filters, drafts, and edits respond immediately.</li><li><strong>Offline durability:</strong> Field teams keep shipping even on flaky connections.</li></ul>`,
  },
];

export const useBlogList = () => {
  return useQuery({
    queryKey: ["journal"],
    placeholderData: FALLBACK_JOURNALS,
    queryFn: async (): Promise<JournalEntry[]> => {
      if (!hasSupabase) return FALLBACK_JOURNALS;
      try {
        const { data, error } = await supabase
          .from("blog")
          .select("*")
          .order("publish_date", { ascending: false });

        if (error || !data || data.length === 0) return FALLBACK_JOURNALS;
        return data.map((post, idx) => ({
          ...post,
          topic: inferTopic(post),
          author: "Prince Kumar Singh",
          issue: String(idx + 1).padStart(2, "0"),
        }));
      } catch {
        return FALLBACK_JOURNALS;
      }
    },
  });
};

export const useBlogPost = (slug: string) => {
  return useQuery({
    queryKey: ["journal", slug],
    queryFn: async (): Promise<JournalEntry | null> => {
      const fallback = FALLBACK_JOURNALS.find((item) => item.slug === slug) ?? null;
      if (!hasSupabase) return fallback;
      try {
        const { data, error } = await supabase
          .from("blog")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        if (!error && data) {
          return {
            ...data,
            topic: inferTopic(data),
            author: "Prince Kumar Singh",
            issue: "01",
          };
        }
      } catch {
        // fall through to local fallback
      }
      return fallback;
    },
    enabled: !!slug,
  });
};

export function getRelatedJournals(current: JournalEntry, all: JournalEntry[], limit = 3): JournalEntry[] {
  const sameTopic = all.filter((p) => p.slug !== current.slug && p.topic === current.topic);
  const others = all.filter((p) => p.slug !== current.slug && p.topic !== current.topic);
  return [...sameTopic, ...others].slice(0, limit);
}
