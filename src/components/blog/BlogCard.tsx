import Link from "next/link";
import { format, parseISO } from "date-fns";
import { ArrowUpRight } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";

export default function BlogCard({ post }: { post: Tables<"blog"> }) {
  return (
    <Link href={`/journal/${post.slug}`} className="post-link">
      {post.thumbnail_url && <img loading="lazy" src={post.thumbnail_url} alt="" />}
      <div>
        <p className="mono">
          {format(parseISO(post.publish_date), "dd MMM yyyy")} &nbsp;/&nbsp; {post.read_time || 5} min read
        </p>
        <h3>{post.title}</h3>
      </div>
      <ArrowUpRight />
    </Link>
  );
}
