"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Clock, Award, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLinkProps } from "@/lib/utils";
import type { CourseItem } from "@/lib/types";

export default function FeaturedTraining({
  courses,
  totalCount,
}: {
  courses: CourseItem[];
  totalCount?: number;
}) {
  const remainingCount = Math.max(
    0,
    (totalCount ?? courses.length) - courses.length
  );
  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-muted/30">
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
              Our Programs
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-2xl sm:text-3xl md:text-4xl font-bold mt-2 text-foreground"
            >
              Featured Training Courses
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Button variant="outline" size="sm" className="group" asChild>
              <Link href="/training">
                View All Courses{remainingCount > 0 ? ` (${remainingCount} more)` : ""}
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* UNIQUE MOBILE HORIZONTAL COURSE CAROUSEL */}
        <div className="md:hidden flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 no-scrollbar -mx-4 px-4">
          {courses.map((course) => {
            const detailsLink = getLinkProps(course.link);
            return (
            <div
              key={course.id}
              className="w-[85vw] max-w-[340px] shrink-0 snap-center bg-card rounded-2xl overflow-hidden border border-border shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="relative h-40 overflow-hidden bg-muted">
                  <Image
                    src={course.image}
                    alt={course.title}
                    fill
                    unoptimized
                    sizes="85vw"
                    className="object-cover"
                  />
                  {course.category && (
                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-card/90 backdrop-blur-md text-foreground border border-border/60">
                        <span>{course.category}</span>
                      </span>
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-secondary text-white">
                      <Award className="w-3 h-3" />
                      {course.level}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1.5">
                    <Clock className="w-3.5 h-3.5 text-secondary" />
                    <span>{course.duration}</span>
                  </div>
                  <h3 className="text-base font-bold text-foreground mb-1.5 line-clamp-1">
                    {course.title}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                    {course.description}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {course.highlights.slice(0, 2).map((h) => (
                      <span
                        key={h}
                        className="text-[10px] px-2 py-0.5 rounded bg-secondary/10 text-secondary font-medium"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 grid grid-cols-2 gap-2">
                {detailsLink && (
                  <Button variant="outline" size="sm" asChild>
                    <a {...detailsLink}>
                      Course Details
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </Button>
                )}
                <Button
                  variant="soft"
                  size="sm"
                  className={detailsLink ? "" : "col-span-2"}
                  asChild
                >
                  <Link href="/training">
                    <BookOpen className="w-3.5 h-3.5" />
                    All Courses
                  </Link>
                </Button>
              </div>
            </div>
            );
          })}
        </div>

        {/* DESKTOP GRID */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {courses.map((course, index) => {
            const detailsLink = getLinkProps(course.link);
            return (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5, scale: 1.01 }}
              className="group bg-card rounded-2xl overflow-hidden border border-border hover:border-secondary/40 hover:shadow-elevated transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-52 overflow-hidden bg-muted">
                  <Image
                    src={course.image}
                    alt={course.title}
                    fill
                    unoptimized
                    sizes="(max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-80" />

                  {course.category && (
                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-card/90 backdrop-blur-md text-foreground border border-border/60 shadow-xs">
                        <span>{course.category}</span>
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-secondary text-white shadow-xs">
                      <Award className="w-3 h-3" />
                      {course.level}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-secondary" />
                      {course.duration}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-secondary transition-colors line-clamp-1">
                    {course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                    {course.description}
                  </p>

                  {course.highlights && course.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-3 border-t border-border/60">
                      {course.highlights.slice(0, 3).map((h, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center text-[11px] px-2 py-0.5 rounded bg-secondary/10 text-secondary font-medium"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 pb-6 pt-0 grid grid-cols-2 gap-2">
                {detailsLink && (
                  <Button variant="outline" size="sm" asChild>
                    <a {...detailsLink}>
                      Course Details
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </Button>
                )}
                <Button
                  variant="soft"
                  size="sm"
                  className={detailsLink ? "" : "col-span-2"}
                  asChild
                >
                  <Link href="/training">
                    <BookOpen className="w-4 h-4" />
                    All Courses
                  </Link>
                </Button>
              </div>
            </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
