import { useQuery } from "@tanstack/react-query";
import { hasSupabase, supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

const FALLBACK_TESTIMONIALS = [
  {
    id: "t-1",
    name: "Aarav Mehta",
    role_or_company: "Founder, NovaCart Retail",
    testimonial_text:
      "ByteWolf delivered our platform ahead of schedule. The speed, clean UI, and attention to detail exceeded our expectations.",
    rating: 5,
    avatar_url: null,
    is_featured: true,
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "t-2",
    name: "Rohan Verma",
    role_or_company: "Operations Head, SwiftRoute Logistics",
    testimonial_text:
      "Working with ByteWolf was effortless. Their automation and analytics tools saved our team hours every week with clear communication from day one.",
    rating: 5,
    avatar_url: null,
    is_featured: true,
    created_at: "2026-11-20T00:00:00Z",
  },
  {
    id: "t-3",
    name: "Sneha Kapoor",
    role_or_company: "Director, BrightLeaf Solutions",
    testimonial_text:
      "Our product went from concept to live launch in weeks. Reliable, responsive, and truly focused on business results.",
    rating: 5,
    avatar_url: null,
    is_featured: true,
    created_at: "2026-11-05T00:00:00Z",
  },
];

export const useTestimonials = () => {
  return useQuery({
    queryKey: ["testimonials"],
    placeholderData: FALLBACK_TESTIMONIALS as unknown as Tables<"testimonials">[],
    queryFn: async (): Promise<Tables<"testimonials">[]> => {
      if (!hasSupabase) return FALLBACK_TESTIMONIALS as unknown as Tables<"testimonials">[];
      try {
        const { data, error } = await supabase
          .from("testimonials")
          .select("*")
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false });

        if (error || !data || data.length === 0) return FALLBACK_TESTIMONIALS as unknown as Tables<"testimonials">[];
        return data;
      } catch {
        return FALLBACK_TESTIMONIALS as unknown as Tables<"testimonials">[];
      }
    },
  });
};
