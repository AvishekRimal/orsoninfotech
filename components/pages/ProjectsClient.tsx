"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Sparkles, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import CTA from "@/components/sections/CTA";
import { Button } from "@/components/ui/button";
import type { ProjectItem } from "@/lib/types";

export default function ProjectsClient({
  projects,
}: {
  projects: ProjectItem[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div className="min-h-screen bg-background">
      <div className="pt-20">
        {/* Hero */}
        <section className="py-12 sm:py-16 md:py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <motion.span
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-secondary/10 text-secondary uppercase tracking-wider mb-3"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Our Portfolio
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mt-2 mb-4 text-foreground leading-tight"
              >
                Projects That{" "}
                <span className="gradient-text">Make Impact</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed"
              >
                Discover our latest work and see how we&apos;ve helped businesses achieve their digital goals.
              </motion.p>

              {/* Category Pills (Horizontal Scroll on Mobile, Centered Wrap on Desktop) */}
              <div className="mt-7 flex md:flex-wrap md:justify-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-1">
                {categories.map((cat) => (
                  <Button
                    key={cat}
                    type="button"
                    size="sm"
                    variant={selectedCategory === cat ? "gradient" : "outline"}
                    onClick={() => setSelectedCategory(cat)}
                    className="shrink-0"
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Projects Grid */}
        <section className="pb-16 sm:pb-20 lg:pb-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {filteredProjects.length === 0 ? (
              <div className="text-center py-14 rounded-2xl border border-border bg-card">
                <p className="text-sm text-muted-foreground">
                  No projects found in this category yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 lg:gap-8">
                {filteredProjects.map((project, index) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-30px" }}
                    transition={{ delay: index * 0.06 }}
                    whileHover={{ y: -5, scale: 1.01 }}
                    className="group bg-card rounded-2xl overflow-hidden border border-border hover:border-secondary/40 hover:shadow-elevated transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-48 sm:h-56 md:h-60 overflow-hidden bg-muted">
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-80" />
                        <div className="absolute top-3 left-3">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-card/90 backdrop-blur-md text-foreground border border-border/60">
                            {project.category}
                          </span>
                        </div>
                        {project.is_featured && (
                          <div className="absolute top-3 right-3">
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-secondary text-white shadow-xs">
                              Featured
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-5 sm:p-6 md:p-7">
                        <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground group-hover:text-secondary transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-muted-foreground mb-4 leading-relaxed line-clamp-3">
                          {project.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {project.technologies.map((tech, techIndex) => (
                            <span
                              key={techIndex}
                              className="px-2.5 py-0.5 sm:px-3 sm:py-1 bg-muted rounded-full text-[11px] sm:text-xs font-medium text-muted-foreground"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 md:px-7 pb-5 sm:pb-6">
                      <Button variant="soft" size="sm" className="w-full" asChild>
                        {project.project_url ? (
                          <a
                            href={project.project_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Launch Project
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <Link href="/contact">
                            Request Similar Solution
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>

        <CTA />
      </div>
    </div>
  );
}
