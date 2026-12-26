import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { queryProjectBySlug } from "@/lib/server/queries";
import { getLinkProps } from "@/lib/utils";

export const dynamic = "force-dynamic";

const getProject = cache(queryProjectBySlug);

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const data = await getProject((await params).slug);
  if (!data) return { title: "Project Not Found | Orson InfoTech" };
  return {
    title: `${data.project.title} | Orson InfoTech`,
    description: data.project.description.slice(0, 160),
  };
}

const CONTAINER = "container mx-auto px-4 sm:px-6 lg:px-8";

export default async function ProjectPage({ params }: PageProps) {
  const data = await getProject((await params).slug);
  if (!data) notFound();
  const { project, related } = data;
  const launch = getLinkProps(project.project_url);

  return (
    <div className="bg-background pt-16 lg:pt-[72px]">
      <div className={`${CONTAINER} py-8 sm:py-10`}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/projects" className="hover:text-foreground">Projects</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-medium text-foreground">{project.title}</span>
        </nav>

        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_44%] lg:gap-10">
          <div>
            <span className="rounded-full border border-secondary/25 bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground">
              {project.category}
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl xl:text-5xl font-extrabold leading-[1.1] tracking-tight">
              <span className="gradient-text">{project.title}</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground whitespace-pre-line">
              {project.description}
            </p>
            {project.technologies.length > 0 && (
              <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
                {project.technologies.map((tech, i) => (
                  <li key={i} className="rounded-lg bg-secondary/10 px-2.5 py-1 text-xs font-semibold text-secondary">
                    {tech}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="gradient" asChild>
                <Link href="/contact">
                  Request Similar Solution
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              {launch && (
                <Button variant="outline" asChild>
                  <a {...launch} target="_blank" rel="noopener noreferrer">
                    Launch Project
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              )}
            </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-muted shadow-elevated">
            <Image src={project.image} alt={project.title} fill priority unoptimized sizes="(max-width: 1024px) 100vw, 44vw" className="object-cover" />
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-12 sm:mt-16">
            <h2 className="mb-5 text-lg sm:text-2xl font-extrabold tracking-tight text-foreground">More projects</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {related.map((item) => (
                <Link key={item.id} href={`/projects/${item.slug}`} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all hover:-translate-y-0.5 hover:border-secondary/40">
                  <div className="relative aspect-[16/9]">
                    <Image src={item.image} alt="" fill unoptimized sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-foreground group-hover:text-secondary">{item.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{item.category}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
