"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ExternalLink,
  Clock,
  Award,
  BookOpen,
  Send,
  X,
  GraduationCap,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import Image from "next/image";
import CTA from "@/components/sections/CTA";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { apiFetch } from "@/lib/api";
import { getLinkProps } from "@/lib/utils";
import { courseInquirySchema, validateWithSchema } from "@/lib/validation";
import type { CourseItem } from "@/lib/types";

const PAGE_SIZE = 12;

export default function TrainingClient({
  courses,
  total,
}: {
  courses: CourseItem[];
  total: number;
}) {
  const { toast } = useToast();
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [catalogCourses, setCatalogCourses] = useState<CourseItem[]>(courses);
  const [totalCount, setTotalCount] = useState<number>(total);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const hasMountedRef = useRef(false);

  const [activeInquiryCourse, setActiveInquiryCourse] =
    useState<CourseItem | null>(null);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryErrors, setInquiryErrors] = useState<Record<string, string>>({});
  const [inquiryData, setInquiryData] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
  });

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: "0",
        });
        if (selectedLevel !== "All") {
          params.set("level", selectedLevel);
        }
        if (searchQuery.trim()) {
          params.set("search", searchQuery.trim());
        }

        const qs = params.toString();
        const data = await apiFetch<{
          courses: CourseItem[];
          total: number;
        }>(`/api/courses${qs ? `?${qs}` : ""}`, {
          signal: controller.signal,
        });

        setCatalogCourses(data.courses);
        setTotalCount(data.total);
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          console.error("Course search API error:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, selectedLevel]);

  const handleLoadMore = async () => {
    if (isLoadingMore || catalogCourses.length >= totalCount) return;
    setIsLoadingMore(true);
    try {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(catalogCourses.length),
      });
      if (selectedLevel !== "All") {
        params.set("level", selectedLevel);
      }
      if (searchQuery.trim()) {
        params.set("search", searchQuery.trim());
      }
      const data = await apiFetch<{
        courses: CourseItem[];
        total: number;
      }>(`/api/courses?${params.toString()}`);

      setCatalogCourses((prev) => {
        const seen = new Set(prev.map((c) => c.id));
        const next = data.courses.filter((c) => !seen.has(c.id));
        return [...prev, ...next];
      });
      setTotalCount(data.total);
    } catch (err) {
      console.error("Load more courses error:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const remainingCount = Math.max(0, totalCount - catalogCourses.length);

  const recommendedList = useMemo(() => {
    return courses.filter((course) => course.recommended);
  }, [courses]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInquiryCourse) return;

    const fieldErrors = await validateWithSchema(
      courseInquirySchema,
      inquiryData
    );
    if (fieldErrors) {
      setInquiryErrors(fieldErrors);
      return;
    }

    setInquiryErrors({});
    setInquirySubmitting(true);

    try {
      await apiFetch("/api/course-inquiries", {
        method: "POST",
        body: JSON.stringify({
          course_id: activeInquiryCourse.id,
          course_title: activeInquiryCourse.title,
          ...inquiryData,
        }),
      });

      toast({
        title: "Inquiry Sent Successfully!",
        description: `Thank you for your interest in ${activeInquiryCourse.title}. Our academic counselor will contact you shortly.`,
      });

      setInquiryData({ name: "", email: "", phone: "", notes: "" });
      setActiveInquiryCourse(null);
    } catch (err) {
      toast({
        title: "Submission Failed",
        description:
          err instanceof Error ? err.message : "Could not submit inquiry.",
        variant: "destructive",
      });
    } finally {
      setInquirySubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="pt-24 sm:pt-28">
        {/* Hero */}
        <section className="pt-2 pb-8 sm:pb-10 relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-secondary/10 via-background to-background pointer-events-none" />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="max-w-2xl mx-auto text-center">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-secondary/10 text-secondary uppercase tracking-wider mb-2.5"
              >
                <GraduationCap className="w-3.5 h-3.5 text-secondary" />
                Industry Certification & Skill Programs
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight"
              >
                Professional Tech & Skill{" "}
                <span className="gradient-text">Training</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="mt-2.5 text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed max-w-xl mx-auto"
              >
                Accelerate your career in software engineering, AI, cloud architecture, design, and cybersecurity with certified courses.
              </motion.p>

              {/* Partner Badge */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-sm"
              >
                <span>Official Training Partner:</span>
                <a
                  href="https://broadwayinfosys.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-secondary hover:underline inline-flex items-center gap-1"
                >
                  Broadway Infosys
                  <ExternalLink className="w-3 h-3" />
                </a>
              </motion.div>

              {/* Search Bar */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="mt-5 sm:mt-6 max-w-xl mx-auto relative"
              >
                <div className="relative flex items-center">
                  {isSearching ? (
                    <Loader2 className="absolute left-3.5 w-4 h-4 text-secondary animate-spin pointer-events-none" />
                  ) : (
                    <Search className="absolute left-3.5 w-4 h-4 text-muted-foreground pointer-events-none" />
                  )}
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by topic (e.g., Python, Next.js, DevOps, AI)..."
                    className="w-full pl-10 pr-16 py-2.5 rounded-xl bg-card border border-border focus:border-secondary focus:ring-2 focus:ring-secondary/20 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground outline-none shadow-sm transition-all"
                  />
                  {searchQuery && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-1.5 h-7 px-2.5 text-xs"
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Recommended Courses Banner */}
        {!searchQuery &&
          selectedLevel === "All" &&
          recommendedList.length > 0 && (
            <section className="pb-8 sm:pb-10">
              <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                <div className="rounded-2xl bg-gradient-to-br from-card via-muted/40 to-card border border-secondary/20 p-5 sm:p-6 md:p-7 shadow-elevated">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-secondary uppercase tracking-wider mb-1">
                        <Award className="w-3.5 h-3.5 text-secondary" />
                        Top Recommended for Developers
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold text-foreground">
                        Best Courses Aligned with Your Tech Stack
                      </h2>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href="https://broadwayinfosys.com/courses"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Broadway Catalog
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </Button>
                  </div>

                  {/* Mobile Horizontal Scroll / Desktop Grid */}
                  <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-2 px-2 md:mx-0 md:px-0 pb-2 md:pb-0">
                    {recommendedList.slice(0, 6).map((course) => {
                      const detailsLink = getLinkProps(course.link);
                      const enrollLink = getLinkProps(course.enrollLink);
                      return (
                      <div
                        key={course.id}
                        className="w-[78vw] max-w-[300px] md:w-auto md:max-w-none shrink-0 snap-center bg-card rounded-xl p-4 border border-border hover:border-secondary/40 hover:shadow-card transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            {course.category ? (
                              <span className="text-xs font-semibold text-secondary">
                                {course.category}
                              </span>
                            ) : (
                              <span />
                            )}
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-secondary/15 text-secondary">
                              Top Match
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-foreground mb-1.5 line-clamp-1">
                            {course.title}
                          </h3>
                          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                            {course.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-border/50 space-y-2.5">
                          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-secondary" />
                              {course.duration}
                            </span>
                            <Button
                              type="button"
                              variant="link"
                              size="sm"
                              onClick={() => {
                                setInquiryErrors({});
                                setActiveInquiryCourse(course);
                              }}
                              className="text-[11px]"
                            >
                              Quick Inquiry
                            </Button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {detailsLink && (
                              <Button
                                variant="outline"
                                size="sm"
                                className={enrollLink ? "" : "col-span-2"}
                                asChild
                              >
                                <a {...detailsLink}>Details</a>
                              </Button>
                            )}
                            {enrollLink && (
                              <Button
                                variant="gradient"
                                size="sm"
                                className={detailsLink ? "" : "col-span-2"}
                                asChild
                              >
                                <a {...enrollLink}>Enroll</a>
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

        {/* Filters */}
        <section className="pb-6">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-muted-foreground font-medium">
                Difficulty Level:
              </span>
              {["All", "Beginner", "Intermediate", "Advanced"].map((level) => (
                <Button
                  key={level}
                  type="button"
                  size="sm"
                  variant={selectedLevel === level ? "soft" : "ghost"}
                  onClick={() => {
                    setSelectedLevel(level);
                  }}
                  className="h-7 px-2.5 text-xs"
                >
                  {level}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Course Catalog */}
        <section className="pb-12 sm:pb-16 lg:pb-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <h3 className="text-base sm:text-lg font-bold text-foreground">
                All Training Courses
              </h3>
              <span className="text-xs font-medium text-muted-foreground">
                {isSearching
                  ? "Searching..."
                  : `Showing ${catalogCourses.length} of ${totalCount} courses`}
              </span>
            </div>

            {catalogCourses.length === 0 ? (
              <div className="py-12 text-center bg-card rounded-2xl border border-border p-6">
                <BookOpen className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
                <h4 className="text-base font-semibold text-foreground">
                  No courses found
                </h4>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
                  No training course matches your current filter selection.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedLevel("All");
                  }}
                  className="mt-5"
                >
                  Reset All Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  <AnimatePresence mode="popLayout">
                    {catalogCourses.map((course, index) => {
                      const detailsLink = getLinkProps(course.link);
                      const enrollLink = getLinkProps(course.enrollLink);
                      return (
                      <motion.div
                        key={course.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: index * 0.03 }}
                        whileHover={{ y: -5, scale: 1.01 }}
                        className="group bg-card rounded-2xl overflow-hidden border border-border hover:border-secondary/40 hover:shadow-elevated transition-all duration-300 flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative h-40 sm:h-44 overflow-hidden bg-muted">
                            <Image
                              src={course.image}
                              alt={course.title}
                              fill
                              unoptimized
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            {(course.category || course.recommended) && (
                              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                {course.category && (
                                  <span className="px-2.5 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-card/90 backdrop-blur-md text-foreground border border-border/60 shadow-sm">
                                    {course.category}
                                  </span>
                                )}
                                {course.recommended && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-secondary text-white shadow-sm">
                                    Top Pick
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="p-4 sm:p-5">
                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-secondary" />
                                {course.duration}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-muted text-[10px] font-medium text-foreground">
                                {course.level}
                              </span>
                            </div>

                            <h4 className="text-sm sm:text-base font-bold text-foreground leading-snug group-hover:text-secondary transition-colors mb-1.5">
                              {course.title}
                            </h4>

                            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                              {course.description}
                            </p>

                            <div className="flex flex-wrap gap-1 mb-1">
                              {course.highlights.map((h, hIdx) => (
                                <span
                                  key={hIdx}
                                  className="px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground"
                                >
                                  ✓ {h}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-border/50 space-y-2.5">
                          <div className="grid grid-cols-2 gap-2">
                            {detailsLink && (
                              <Button
                                variant="outline"
                                size="sm"
                                className={enrollLink ? "" : "col-span-2"}
                                asChild
                              >
                                <a {...detailsLink}>
                                  Course Details
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </a>
                              </Button>
                            )}

                            {enrollLink && (
                              <Button
                                variant="gradient"
                                size="sm"
                                className={detailsLink ? "" : "col-span-2"}
                                asChild
                              >
                                <a {...enrollLink}>
                                  Enroll Now
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </Button>
                            )}
                          </div>

                          <div className="text-center">
                            <Button
                              type="button"
                              variant="link"
                              size="sm"
                              onClick={() => {
                                setInquiryErrors({});
                                setActiveInquiryCourse(course);
                              }}
                              className="text-[11px] text-muted-foreground hover:text-secondary"
                            >
                              Need guidance? Instant Inquiry
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                      );
                    })}
                  </AnimatePresence>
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
                        `Load More Courses (${remainingCount} remaining)`
                      )}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Inquiry Modal */}
        <AnimatePresence>
          {activeInquiryCourse && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-md bg-card rounded-2xl border border-border p-6 shadow-elevated"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setActiveInquiryCourse(null)}
                  className="absolute top-3 right-3"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </Button>

                <h3 className="text-lg font-bold text-foreground mb-1">
                  Course Inquiry
                </h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Inquiring about{" "}
                  <span className="font-semibold text-secondary">
                    {activeInquiryCourse.title}
                  </span>
                </p>

                <form noValidate onSubmit={handleInquirySubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Full Name
                    </label>
                    <Input
                      placeholder="Enter your name"
                      value={inquiryData.name}
                      onChange={(e) => {
                        setInquiryData({ ...inquiryData, name: e.target.value });
                        if (inquiryErrors.name) {
                          setInquiryErrors((prev) => ({ ...prev, name: "" }));
                        }
                      }}
                      className="h-10 text-xs"
                    />
                    <FieldError message={inquiryErrors.name} />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={inquiryData.email}
                      onChange={(e) => {
                        setInquiryData({ ...inquiryData, email: e.target.value });
                        if (inquiryErrors.email) {
                          setInquiryErrors((prev) => ({ ...prev, email: "" }));
                        }
                      }}
                      className="h-10 text-xs"
                    />
                    <FieldError message={inquiryErrors.email} />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      Phone Number
                    </label>
                    <Input
                      type="tel"
                      placeholder="Enter phone number"
                      value={inquiryData.phone}
                      onChange={(e) => {
                        setInquiryData({ ...inquiryData, phone: e.target.value });
                        if (inquiryErrors.phone) {
                          setInquiryErrors((prev) => ({ ...prev, phone: "" }));
                        }
                      }}
                      className="h-10 text-xs"
                    />
                    <FieldError message={inquiryErrors.phone} />
                  </div>

                  <Button
                    type="submit"
                    variant="gradient"
                    size="default"
                    className="w-full"
                    disabled={inquirySubmitting}
                  >
                    {inquirySubmitting ? "Submitting..." : "Send Course Inquiry"}
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <CTA />
      </div>
    </div>
  );
}
