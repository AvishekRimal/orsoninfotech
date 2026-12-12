"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ExternalLink, Layers, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getLinkProps } from "@/lib/utils";
import type { ProjectItem } from "@/lib/types";

interface ProjectDetailsModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

/**
 * Shared project details modal used on both the Home featured projects section
 * and the Projects catalog page, with mobile-friendly action button spacing.
 */
export function ProjectDetailsModal({
  project,
  onClose,
}: ProjectDetailsModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  const launchProps = project ? getLinkProps(project.project_url) : null;

  return (
    <AnimatePresence>
      {project && (
        <div
          onClick={onClose}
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
                src={project.image}
                alt={project.title}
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
                onClick={onClose}
                aria-label="Close project details"
                className="absolute top-3 right-3 h-8 w-8 rounded-full bg-card/90 backdrop-blur-md"
              >
                <X className="w-4 h-4" />
              </Button>
              <div className="absolute bottom-3 left-4 flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-card/90 backdrop-blur-md text-foreground border border-border/60">
                  {project.category}
                </span>
                {project.is_featured && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-secondary text-white">
                    Featured
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 min-h-0 p-5 sm:p-6 overflow-y-auto space-y-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-foreground">
                  {project.title}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>
              </div>

              {project.technologies.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-secondary" />
                    Tech Stack
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.map((tech, idx) => (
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
            </div>

            <div className="shrink-0 px-5 py-4 sm:px-6 border-t border-border bg-card flex flex-col sm:flex-row gap-3">
              {launchProps && (
                <Button
                  variant="gradient"
                  size="default"
                  className="w-full sm:flex-1"
                  asChild
                >
                  <a
                    {...launchProps}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Launch Project
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              )}
              <Button
                variant={launchProps ? "outline" : "gradient"}
                size="default"
                className="w-full sm:flex-1"
                asChild
              >
                <Link href="/contact" onClick={onClose}>
                  Request Similar Solution
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
