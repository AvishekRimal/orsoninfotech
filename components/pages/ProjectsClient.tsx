"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Sparkles, ArrowRight, Eye, X, Layers } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import CTA from "@/components/sections/CTA";
import { Button } from "@/components/ui/button";
import { getLinkProps } from "@/lib/utils";
import type { ProjectItem } from "@/lib/types";

export default function ProjectsClient({
  projects,
}: {
  projects: ProjectItem[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject]);

  const activeLaunchProps = activeProject
    ? getLinkProps(activeProject.project_url)
    : null;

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
                {categories.map((cat) => (
                  <Button
                    key={cat}
                    type="button"
                    size="sm"
                    variant={selectedCategory === cat ? "gradient" : "outline"}
                    onClick={() => setSelectedCategory(cat)}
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
            {filteredProjects.length === 0 ? (
              <div className="text-center py-12 rounded-2xl border border-border bg-card">
                <p className="text-sm text-muted-foreground">
                  No projects found in this category yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {filteredProjects.map((project, index) => (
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
                      {project.project_url && (
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 shrink-0"
                          asChild
                        >
                          <a
                            {...(getLinkProps(project.project_url) || {
                              href: project.project_url,
                              target: "_blank",
                              rel: "noopener noreferrer",
                            })}
                            aria-label={`Open ${project.title}`}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Project Details Popup Modal */}
        <AnimatePresence>
          {activeProject && (
            <div
              onClick={() => setActiveProject(null)}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ duration: 0.18 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-xl bg-card rounded-2xl border border-border overflow-hidden shadow-elevated max-h-[90vh] flex flex-col"
              >
                <div className="relative h-48 sm:h-56 bg-muted shrink-0">
                  <Image
                    src={activeProject.image}
                    alt={activeProject.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 600px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-transparent" />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setActiveProject(null)}
                    aria-label="Close project details"
                    className="absolute top-3 right-3 h-8 w-8 rounded-full bg-card/90 backdrop-blur-md"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  <div className="absolute bottom-3 left-4 flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-card/90 backdrop-blur-md text-foreground border border-border/60">
                      {activeProject.category}
                    </span>
                    {activeProject.is_featured && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-secondary text-white">
                        Featured
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-foreground">
                      {activeProject.title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {activeProject.description}
                    </p>
                  </div>

                  {activeProject.technologies.length > 0 && (
                    <div>
                      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-secondary" />
                        Tech Stack
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {activeProject.technologies.map((tech, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 bg-muted rounded-lg text-xs font-medium text-foreground"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-border flex flex-col sm:flex-row gap-2.5">
                    {activeLaunchProps && (
                      <Button variant="gradient" size="sm" className="flex-1" asChild>
                        <a {...activeLaunchProps}>
                          Launch Project
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </Button>
                    )}
                    <Button
                      variant={activeLaunchProps ? "outline" : "gradient"}
                      size="sm"
                      className="flex-1"
                      asChild
                    >
                      <Link href="/contact" onClick={() => setActiveProject(null)}>
                        Request Similar Solution
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <CTA />
      </div>
    </div>
  );
}
