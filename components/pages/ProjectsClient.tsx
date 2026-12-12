"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Sparkles, Eye, Loader2 } from "lucide-react";
import Image from "next/image";
import CTA from "@/components/sections/CTA";
import { Button } from "@/components/ui/button";
import { ProjectDetailsModal } from "@/components/shared/ProjectDetailsModal";
import { apiFetch } from "@/lib/api";
import { getLinkProps } from "@/lib/utils";
import type { ProjectItem } from "@/lib/types";

const PAGE_SIZE = 12;

export default function ProjectsClient({
  projects,
  categories,
  total,
}: {
  projects: ProjectItem[];
  categories: string[];
  total: number;
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [items, setItems] = useState<ProjectItem[]>(projects);
  const [totalCount, setTotalCount] = useState<number>(total);
  const [projectCategories, setProjectCategories] = useState<string[]>(
    categories.length > 0 ? categories : ["All"]
  );
  const [isLoadingFilter, setIsLoadingFilter] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const filterAbortRef = useRef<AbortController | null>(null);

  const handleCategoryChange = async (cat: string) => {
    setSelectedCategory(cat);
    filterAbortRef.current?.abort();
    const controller = new AbortController();
    filterAbortRef.current = controller;
    setIsLoadingFilter(true);
    try {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: "0",
      });
      if (cat !== "All") {
        params.set("category", cat);
      }
      const data = await apiFetch<{
        projects: ProjectItem[];
        categories: string[];
        total: number;
      }>(`/api/projects?${params.toString()}`, {
        signal: controller.signal,
      });
      setItems(data.projects);
      setTotalCount(data.total);
      if (data.categories?.length) {
        setProjectCategories(data.categories);
      }
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        console.error("Project filter API error:", err);
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingFilter(false);
      }
    }
  };

  const handleLoadMore = async () => {
    if (isLoadingMore || items.length >= totalCount) return;
    setIsLoadingMore(true);
    try {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(items.length),
      });
      if (selectedCategory !== "All") {
        params.set("category", selectedCategory);
      }
      const data = await apiFetch<{
        projects: ProjectItem[];
        total: number;
      }>(`/api/projects?${params.toString()}`);

      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const next = data.projects.filter((p) => !seen.has(p.id));
        return [...prev, ...next];
      });
      setTotalCount(data.total);
    } catch (err) {
      console.error("Load more projects error:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const remainingCount = Math.max(0, totalCount - items.length);

  return (
    <div className="min-h-screen bg-background">
      <div className="pt-24 sm:pt-28">
        {/* Hero */}
        <section className="pt-2 pb-8 sm:pb-10">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="max-w-2xl mx-auto text-center">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-secondary/10 text-secondary uppercase tracking-wider mb-2.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Our Portfolio
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-2.5 text-foreground leading-tight"
              >
                Projects That{" "}
                <span className="gradient-text">Make Impact</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed"
              >
                Discover our latest work and see how we&apos;ve helped businesses achieve their digital goals.
              </motion.p>

              {/* Category Pills */}
              <div className="mt-6 flex md:flex-wrap md:justify-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-1">
                {projectCategories.map((cat) => (
                  <Button
                    key={cat}
                    type="button"
                    size="sm"
                    variant={selectedCategory === cat ? "gradient" : "outline"}
                    onClick={() => handleCategoryChange(cat)}
                    className="shrink-0 h-8 text-xs"
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4-Column Compact Projects Grid */}
        <section className="pb-12 sm:pb-16 lg:pb-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base sm:text-lg font-bold text-foreground">
                {selectedCategory === "All"
                  ? "All Projects"
                  : `${selectedCategory} Projects`}
              </h2>
              <span className="text-xs font-medium text-muted-foreground">
                {isLoadingFilter
                  ? "Loading..."
                  : `Showing ${items.length} of ${totalCount} projects`}
              </span>
            </div>

            {items.length === 0 ? (
              <div className="text-center py-12 rounded-2xl border border-border bg-card">
                <p className="text-sm text-muted-foreground">
                  No projects found in this category yet.
                </p>
              </div>
            ) : (
              <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {items.map((project, index) => {
                  const cardLaunchProps = getLinkProps(project.project_url);
                  return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-20px" }}
                    transition={{ delay: index * 0.04 }}
                    whileHover={{ y: -4 }}
                    className="group bg-card rounded-xl overflow-hidden border border-border hover:border-secondary/40 hover:shadow-elevated transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="relative block w-full h-36 sm:h-40 overflow-hidden bg-muted text-left cursor-pointer"
                      >
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-transparent to-transparent" />
                        <div className="absolute top-2.5 left-2.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-card/90 backdrop-blur-md text-foreground border border-border/60">
                            {project.category}
                          </span>
                        </div>
                        {project.is_featured && (
                          <div className="absolute top-2.5 right-2.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-secondary text-white shadow-xs">
                              Featured
                            </span>
                          </div>
                        )}
                      </button>

                      <div className="p-4">
                        <h3 className="text-sm sm:text-base font-bold mb-1.5 text-foreground group-hover:text-secondary transition-colors line-clamp-1">
                          {project.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mb-3 leading-relaxed line-clamp-2">
                          {project.description}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {project.technologies.slice(0, 3).map((tech, techIndex) => (
                            <span
                              key={techIndex}
                              className="px-2 py-0.5 bg-muted rounded-md text-[10px] font-medium text-muted-foreground"
                            >
                              {tech}
                            </span>
                          ))}
                          {project.technologies.length > 3 && (
                            <span className="px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                              +{project.technologies.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 border-t border-border/50 flex items-center gap-2">
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => setActiveProject(project)}
                        className="flex-1 h-8 text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View More
                      </Button>
                      {cardLaunchProps && (
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 shrink-0"
                          asChild
                        >
                          <a
                            {...cardLaunchProps}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${project.title}`}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </motion.div>
                  );
                })}
              </div>

              {remainingCount > 0 && (
                <div className="mt-10 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading more...
                      </>
                    ) : (
                      `Load More Projects (${remainingCount} remaining)`
                    )}
                  </Button>
                </div>
              )}
              </>
            )}
          </div>
        </section>

        {/* Project Details Popup Modal */}
        <ProjectDetailsModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
        />

        <CTA />
      </div>
    </div>
  );
}
