"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ExternalLink, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectDetailsModal } from "@/components/shared/ProjectDetailsModal";
import { getLinkProps } from "@/lib/utils";
import type { ProjectItem } from "@/lib/types";

const FeaturedProjects = ({
  projects,
  totalCount,
}: {
  projects: ProjectItem[];
  totalCount?: number;
}) => {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const remainingCount = Math.max(
    0,
    (totalCount ?? projects.length) - projects.length
  );

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider"
            >
              Our Work
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-2xl sm:text-3xl md:text-4xl font-bold mt-2 text-foreground"
            >
              Featured Projects
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Button variant="outline" size="sm" className="group" asChild>
              <Link href="/projects">
                View All Projects{remainingCount > 0 ? ` (${remainingCount} more)` : ""}
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* UNIQUE MOBILE HORIZONTAL SHOWCASE REEL */}
        <div className="md:hidden flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 no-scrollbar -mx-4 px-4">
          {projects.map((project) => {
            const cardLaunchProps = getLinkProps(project.project_url);
            return (
              <div
                key={project.id}
                className="w-[85vw] max-w-[340px] shrink-0 snap-center bg-card rounded-2xl overflow-hidden border border-border shadow-soft flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="relative block w-full h-44 overflow-hidden bg-muted text-left cursor-pointer"
                  >
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      unoptimized
                      sizes="85vw"
                      className="object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-card/90 backdrop-blur-md text-foreground border border-border/60">
                        {project.category}
                      </span>
                    </div>
                  </button>
                  <div className="p-4">
                    <h3 className="text-base font-bold text-foreground mb-1.5">
                      {project.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-3">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded-md bg-muted text-[10px] font-medium text-muted-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => setActiveProject(project)}
                    className="flex-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View More
                  </Button>
                  {cardLaunchProps && (
                    <Button
                      variant="outline"
                      size="icon"
                      className="shrink-0"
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
              </div>
            );
          })}
        </div>

        {/* DESKTOP GRID */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {projects.map((project, index) => {
            const cardLaunchProps = getLinkProps(project.project_url);
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.01 }}
                className="group bg-card rounded-2xl overflow-hidden border border-border hover:border-secondary/40 hover:shadow-elevated transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="relative block w-full h-52 overflow-hidden bg-muted text-left cursor-pointer"
                  >
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      unoptimized
                      sizes="(max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-80" />
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center shadow-md">
                        <Eye className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </button>

                  <div className="p-6">
                    <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
                      {project.category}
                    </span>
                    <h3 className="text-xl font-bold mt-1 mb-2 text-foreground group-hover:text-secondary transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-0.5 rounded-full bg-muted text-[11px] font-medium text-muted-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => setActiveProject(project)}
                    className="flex-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View More
                  </Button>
                  {cardLaunchProps && (
                    <Button
                      variant="outline"
                      size="icon"
                      className="shrink-0"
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
      </div>

      <ProjectDetailsModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
};

export default FeaturedProjects;
