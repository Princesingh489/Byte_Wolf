import { useState } from "react";
import Layout from "@/components/layout/Layout";
import { usePortfolioList } from "@/hooks/usePortfolio";
import PortfolioCard from "@/components/portfolio/PortfolioCard";
import TestimonialsSection from "@/components/testimonials/TestimonialsSection";

export default function Portfolio() {
  const { data = [] } = usePortfolioList();
  const [category, setCategory] = useState("All");
  const options = ["All", ...new Set(data.map(project => project.category))];
  const current = options.includes(category) ? category : "All";
  return (
    <Layout>
      <div className="frame block-space">
        <h1 className="page-title">Work<span>.</span></h1>
        <div className="filters" role="group" aria-label="Filter work by category">
          {options.map(option => <button key={option} aria-pressed={option === current}
            onClick={() => setCategory(option)}>{option}</button>)}
        </div>
        <div className="work-grid">
          {data.filter(project => current === "All" || project.category === current)
            .map(project => <PortfolioCard key={project.id} project={project} />)}
        </div>
      </div>
      <TestimonialsSection />
    </Layout>
  );
}
