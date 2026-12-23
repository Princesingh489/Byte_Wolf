import { useQuery } from "@tanstack/react-query";
import { hasSupabase, supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import pricePingImg from "@/assets/price-ping.jpg";
import aiDocQaImg from "@/assets/ai-doc-qa.jpg";
import supplyChainImg from "@/assets/supply-chain.jpg";
import ecommerceAnalyticsImg from "@/assets/ecommerce-analytics.jpg";
import guruEngineeringImg from "@/assets/guru-engineering.jpg";
import gyanJyotiImg from "@/assets/gyan-jyoti.jpg";

const FALLBACK_PORTFOLIO = [
  {
    id: "guru-engineering",
    title: "Industrial Machinery & Admin App",
    slug: "guru-engineering",
    category: "Mobile App",
    client: "Guru Engineering Machinery",
    year: 2026,
    description:
      "Full-fledged Flutter two-app architecture (Customer + Admin) for industrial machinery catalog, spare parts finder, and turnkey plant ROI.",
    content:
      "Guru Engineering Machinery (ESTD 1989, Hajipur) needed a modern mobile platform to showcase 400+ installed industrial plants and streamline customer inquiries & spare-parts ordering.\n\nWhat ByteWolf Built:\n• Two-App Architecture: Dedicated Customer App and Admin App built with Flutter Clean Architecture.\n• Machinery Catalog & Specs: 12+ industrial machinery models with detailed specifications and turnkey plant ROI insights.\n• Spare Parts Finder: Quick search and 1-tap ordering for replacement parts.\n• Executive Admin Dashboard: Summary cards, real-time order tracking, and status management.",
    preview_image_1: guruEngineeringImg.src,
    gallery_images: [],
    live_url: "https://github.com/Princesingh489/Guru_Engineering",
    tags: ["Flutter", "Mobile App", "Clean Architecture"],
    featured: true,
    created_at: "2026-12-10T00:00:00Z",
    updated_at: "2026-12-10T00:00:00Z",
  },
  {
    id: "gyan-jyoti-vidyalaya",
    title: "School & Admissions Website",
    slug: "gyan-jyoti-vidyalaya",
    category: "Web Platform",
    client: "Educational Institution",
    year: 2026,
    description:
      "Modern, responsive school & admissions website featuring multi-campus info, facilities showcase, online inquiries, and mandatory disclosure.",
    content:
      "Designed and built a fast, mobile-first school & admissions web platform to help parents explore campuses, facilities, and apply online effortlessly.\n\nKey Features:\n• Admissions & Inquiry Flow: Clear 'Apply Now' CTAs, admission notices, and 1-click WhatsApp/call actions.\n• Multi-Campus & Facilities Showcase: Dedicated sections for academics, labs, sports, and campus galleries.\n• Mandatory Disclosure & Compliance: Organized document access for parents and regulatory bodies.\n• Fast & Responsive: Clean HTML/CSS/JS architecture deployed live on Netlify.",
    preview_image_1: gyanJyotiImg.src,
    gallery_images: [],
    live_url: "https://gyan-jyoti-vidyalaya.netlify.app/",
    tags: ["School Website", "Responsive UI", "Netlify"],
    featured: true,
    created_at: "2026-12-08T00:00:00Z",
    updated_at: "2026-12-08T00:00:00Z",
  },
  {
    id: "price-ping",
    title: "Price Ping — Multi-Store Price Tracker",
    slug: "price-ping",
    category: "Web Platform",
    client: "Price Ping (priceping.store)",
    year: 2026,
    description:
      "India's multi-store price comparison & tracking platform helping shoppers compare prices and track deals in real time.",
    content:
      "Price Ping (https://priceping.store) is India's multi-store price comparison and deal-tracking platform built to help shoppers find the lowest prices without checking multiple apps.\n\nKey Features:\n• Multi-Store Comparison: Compare product prices across major Indian e-commerce stores in one place.\n• Real-Time Price Tracking & Alerts: Track price drops and view historical price trends before buying.\n• Fast, Clean UI: Mobile-friendly search, instant product matching, and clear deal badges.\n• Live Hosted Website: https://priceping.store",
    preview_image_1: pricePingImg.src,
    gallery_images: [],
    live_url: "https://priceping.store",
    tags: ["Web App", "Price Tracking", "Full-Stack"],
    featured: true,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "ai-document-qa",
    title: "AI Document Q&A System",
    slug: "ai-document-qa",
    category: "AI & Automation",
    client: "ByteWolf AI",
    year: 2026,
    description:
      "Intelligent document analysis and question-answering system powered by Python, LangChain, and FastAPI.",
    content:
      "Built an AI-powered document intelligence platform that lets teams upload PDFs, reports, and manuals and get instant, accurate answers with exact page citations.\n\nKey Features:\n• Multi-Document Q&A: Upload and query multiple PDFs simultaneously using semantic vector search (FAISS).\n• Cited AI Responses: Powered by LangChain and Google Gemini so every answer includes source references.\n• Clean Interactive UI: Built with Python, Streamlit, and SQLite for fast local and cloud deployment.",
    preview_image_1: aiDocQaImg.src,
    gallery_images: [],
    live_url: "https://github.com/Princesingh489",
    tags: ["Python", "LangChain", "FastAPI", "AI"],
    featured: true,
    created_at: "2026-11-15T00:00:00Z",
    updated_at: "2026-11-15T00:00:00Z",
  },
  {
    id: "supply-chain-logistics",
    title: "Supply Chain Logistics Portal",
    slug: "supply-chain-logistics",
    category: "Data & Python",
    client: "Logistics Optimization",
    year: 2026,
    description:
      "Smart logistics & route optimization system that cut delivery costs by ~12.5% and reduced traffic delays by ~46%.",
    content:
      "Designed and engineered a smart logistics and route-planning portal to optimize fleet deliveries and reduce operational bottlenecks.\n\nKey Results & Features:\n• ~12.5% Cost Reduction: Data-driven route optimization lowered fuel and delivery expenses.\n• ~46% Fewer Delays: Real-time traffic and route efficiency modeling improved on-time delivery.\n• Interactive Map & Analytics: Built with Python, Streamlit, Scikit-learn, PyDeck, and Plotly for live fleet visualization.",
    preview_image_1: supplyChainImg.src,
    gallery_images: [],
    live_url: "https://github.com/Princesingh489",
    tags: ["Python", "Data Analytics", "Logistics"],
    featured: true,
    created_at: "2026-10-20T00:00:00Z",
    updated_at: "2026-10-20T00:00:00Z",
  },
  {
    id: "ecommerce-analytics-dashboard",
    title: "E-commerce Analytics Dashboard",
    slug: "ecommerce-analytics-dashboard",
    category: "Data & Python",
    client: "E-Commerce Sales Intelligence",
    year: 2026,
    description:
      "End-to-end data analytics solution analyzing e-commerce sales (₹22,97,201), profit (₹2,86,397), and 9,994 orders across regions and categories.",
    content:
      "Built an end-to-end e-commerce analytics pipeline combining Python data cleaning, SQL querying, and interactive executive dashboards.\n\nKey Highlights:\n• KPI Tracking: ₹22,97,201 Total Sales, ₹2,86,397 Total Profit, and 9,994 Orders.\n• Category & Regional Insights: Profit margin by category, top-performing products, and regional sales breakdown.\n• Tech Stack: Python (Jupyter Notebook), SQL, and BI Data Visualization.",
    preview_image_1: ecommerceAnalyticsImg.src,
    gallery_images: [],
    live_url: "https://github.com/Princesingh489/E-commerce-Analytics-Dashboard",
    tags: ["Python", "SQL", "Data Analytics"],
    featured: true,
    created_at: "2026-09-10T00:00:00Z",
    updated_at: "2026-09-10T00:00:00Z",
  },
];

export const usePortfolioList = () => {
  return useQuery({
    queryKey: ["portfolio"],
    placeholderData: FALLBACK_PORTFOLIO as unknown as Tables<"portfolio">[],
    queryFn: async (): Promise<Tables<"portfolio">[]> => {
      if (!hasSupabase) return FALLBACK_PORTFOLIO as unknown as Tables<"portfolio">[];
      try {
        const { data, error } = await supabase
          .from("portfolio")
          .select("*")
          .order("created_at", { ascending: false });

        if (error || !data || data.length === 0) return FALLBACK_PORTFOLIO as unknown as Tables<"portfolio">[];
        return data;
      } catch {
        return FALLBACK_PORTFOLIO as unknown as Tables<"portfolio">[];
      }
    },
  });
};

export const usePortfolioItem = (slug: string) => {
  return useQuery({
    queryKey: ["portfolio", slug],
    queryFn: async (): Promise<Tables<"portfolio"> | null> => {
      if (!hasSupabase) return (FALLBACK_PORTFOLIO.find(item => item.slug === slug) ?? null) as unknown as Tables<"portfolio"> | null;
      try {
        const { data, error } = await supabase
          .from("portfolio")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        if (!error && data) return data;
      } catch {
        // fall through to local fallback
      }
      return (FALLBACK_PORTFOLIO.find((item) => item.slug === slug) ?? null) as unknown as Tables<"portfolio"> | null;
    },
    enabled: !!slug,
  });
};
