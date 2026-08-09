"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Award, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COURSES } from "@/lib/training";

export default function FeaturedTraining() {
  // Get recommended / featured training courses
  const featuredCourses = COURSES.filter((c) => c.recommended).slice(0, 3);
  const displayCourses = featuredCourses.length >= 3 ? featuredCourses : COURSES.slice(0, 3);

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-slate-50/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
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
            <Button variant="outline" size="sm" className="group text-xs sm:text-sm" asChild>
              <Link href="/training">
                View All Courses
                <ArrowRight className="ml-1.5 w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* Training Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {displayCourses.map((course, index) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5, scale: 1.01 }}
              className="group bg-card rounded-xl sm:rounded-2xl overflow-hidden border border-border hover:border-secondary/40 hover:shadow-elevated transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Image Container */}
                <div className="relative h-44 sm:h-48 md:h-52 overflow-hidden bg-muted">
                  <Image
                    src={course.image}
                    alt={course.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-80" />
                  
                  {/* Category Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-md text-foreground shadow-xs">
                      <span>{course.categoryIcon}</span>
                      <span>{course.category}</span>
                    </span>
                  </div>

                  {/* Level Badge */}
                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/90 text-primary-foreground shadow-xs">
                      <Award className="w-3 h-3" />
                      {course.level}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 sm:p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-secondary" />
                        {course.duration}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold mb-2 text-foreground group-hover:text-secondary transition-colors line-clamp-1">
                      {course.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                      {course.description}
                    </p>
                  </div>

                  {/* Highlights */}
                  {course.highlights && course.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/60">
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

              {/* Action Button */}
              <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0">
                <Link
                  href="/training"
                  className="inline-flex items-center justify-center w-full gap-2 px-4 py-2.5 rounded-lg bg-secondary/10 text-secondary hover:bg-secondary hover:text-white font-medium text-xs sm:text-sm transition-colors duration-200"
                >
                  <BookOpen className="w-4 h-4" />
                  Explore Course
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
