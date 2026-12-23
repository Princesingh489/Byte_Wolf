import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Layout from "@/components/layout/Layout";
import Hero from "@/components/Hero";
import About from "@/components/About";
import FAQ from "@/components/FAQ";
import { usePortfolioList } from "@/hooks/usePortfolio";
import { useBlogList } from "@/hooks/useBlog";
import SelectedWork from "@/components/portfolio/SelectedWork";
import BlogCard from "@/components/blog/BlogCard";
import ProcessSlider from "@/components/ProcessSlider";
import PricingPlans from "@/components/PricingPlans";
import TestimonialsSection from "@/components/testimonials/TestimonialsSection";
import BookingSection from "@/components/BookingSection";

export default function Index() {
  const { data: portfolio } = usePortfolioList();
  const { data: blog } = useBlogList();
  return (
    <Layout>
      <Hero />
      <SelectedWork projects={portfolio ?? []} />
      <ProcessSlider />
      <PricingPlans />
      <About />
      <TestimonialsSection />
      <section className="frame block-space">
        <div className="heading-row">
          <h2>Journal<span>.</span></h2>
          <Link className="text-link" href="/journal">All articles <ArrowUpRight /></Link>
        </div>
        {blog?.slice(0, 3).map(post => <BlogCard key={post.id} post={post} />)}
      </section>
      <FAQ />
      <BookingSection />
    </Layout>
  );
}
