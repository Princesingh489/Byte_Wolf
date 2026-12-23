import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

export default function PortfolioCard({ project }: { project: Tables<"portfolio"> }) {
  return (
    <Link href={`/portfolio/${project.slug}`} className="work-link">
      <div className="work-image">
        <img src={project.preview_image_1} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="work-name">
        <div>
          <p className="mono">{project.category} &nbsp;/&nbsp; {project.year || new Date(project.created_at).getFullYear()}</p>
          <h3>{project.title}</h3>
        </div>
        <span className="round-link"><ArrowUpRight /></span>
      </div>
    </Link>
  );
}
