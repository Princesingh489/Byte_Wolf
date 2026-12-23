import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import DOMPurify from "dompurify";
import Layout from "@/components/layout/Layout";
import { usePortfolioItem } from "@/hooks/usePortfolio";
import LoadingSkeleton from "@/components/ui/loading-skeleton";
import { HeroContent, HeroItem, FadeScale, StaggerContainer, StaggerItem } from "@/components/ui/scroll-animation";

const PortfolioDetail = () => {
  const slug = useParams<{ slug: string }>()?.slug;
  const { data: project, isLoading, error } = usePortfolioItem(slug || "");

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-20">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-32" />
            <div className="h-12 bg-muted rounded w-2/3" />
            <div className="grid grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => <LoadingSkeleton key={i} variant="image" />)}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !project) {
    return (
      <Layout>
        <div className="container py-20">
          <div className="max-w-xl mx-auto text-center">
            <h1 className="text-3xl font-bold mb-4">Project Not Found</h1>
            <p className="text-muted-foreground mb-8">
              The project you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/portfolio" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-full">
              <ArrowLeft className="w-4 h-4" />
              Back to Portfolio
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const images = [project.preview_image_1, project.preview_image_2, project.preview_image_3, project.preview_image_4].filter(Boolean) as string[];

  return (
    <Layout>
      {/* Header */}
      <section className="py-16 md:py-24">
        <div className="container">
          <HeroContent>
            <HeroItem>
              <Link href="/portfolio" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8">
                <ArrowLeft className="w-4 h-4" />
                Back to Portfolio
              </Link>
            </HeroItem>

            <div className="max-w-3xl">
              <HeroItem>
                <span className="mono inline-block mb-6 text-primary">
                  {project.category}
                </span>
              </HeroItem>
              <HeroItem>
                <h1 className="detail-title">
                  {project.title}
                </h1>
              </HeroItem>
              {project.description && (
                <HeroItem>
                  <div 
                    className="mt-8 prose-editorial" 
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(project.description) }} 
                  />
                </HeroItem>
              )}
            </div>
          </HeroContent>
        </div>
      </section>

      {/* Image Gallery */}
      <section className="pb-24 md:pb-32">
        <div className="container">
          <StaggerContainer className={images.length > 1 ? "grid grid-cols-1 md:grid-cols-2 gap-5" : "max-w-5xl"}>
            {images.map((image, index) => (
              <StaggerItem key={index}>
                <FadeScale>
                  <div className="overflow-hidden rounded-xl">
                    <img 
                      src={image} 
                      alt={`${project.title} - Image ${index + 1}`} 
                      className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105" 
                      loading={index === 0 ? "eager" : "lazy"} 
                    />
                  </div>
                </FadeScale>
              </StaggerItem>
            ))}
          </StaggerContainer>

          {/* Project Details, Tags & Live / GitHub Link */}
          <div className="mt-12 max-w-3xl space-y-6">
            {(project as { content?: string }).content && (
              <div className="text-base md:text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                {(project as { content?: string }).content}
              </div>
            )}

            {Array.isArray((project as { tags?: string[] }).tags) && (
              <div className="flex flex-wrap gap-2">
                {(project as { tags?: string[] }).tags!.map((tag) => (
                  <span
                    key={tag}
                    className="px-3.5 py-1 text-xs font-medium rounded-full bg-secondary text-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {(project as { live_url?: string }).live_url && (
              <div className="pt-2">
                <a
                  href={(project as { live_url?: string }).live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-foreground text-background px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  {(project as { live_url?: string }).live_url?.includes("github.com") ? "View on GitHub" : "View live project"} ↗
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PortfolioDetail;
