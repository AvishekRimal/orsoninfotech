"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import EnrollForm from "@/components/shared/EnrollForm";
import { Button, type ButtonProps } from "@/components/ui/button";
import type { CourseModule, UpcomingClass } from "@/lib/course-details";

/** A button that opens the enrolment or inquiry form in a dialog. */
export function RequestButton({
  courseId,
  courseTitle,
  requestType,
  children,
  ...button
}: ButtonProps & {
  courseId: number;
  courseTitle: string;
  requestType: "inquiry" | "enrollment";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Remounting clears an earlier "request received" message.
  const [opened, setOpened] = useState(0);

  return (
    <>
      <Button
        type="button"
        {...button}
        onClick={() => {
          setOpened((n) => n + 1);
          dialog.current?.showModal();
        }}
      >
        {children}
      </Button>
      <dialog
        ref={dialog}
        aria-label={requestType === "enrollment" ? "Enroll" : "Send inquiry"}
        className="visible m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-6 text-left text-foreground shadow-elevated backdrop:bg-black/60"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold">
              {requestType === "enrollment" ? "Enroll Now" : "Send Inquiry"}
            </h2>
            <p className="text-xs text-secondary font-semibold">{courseTitle}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
        {opened > 0 && (
          <EnrollForm
            key={opened}
            courseId={courseId}
            courseTitle={courseTitle}
            requestType={requestType}
          />
        )}
      </dialog>
    </>
  );
}

/**
 * The in-page menu. Once it scrolls out of view, a full-width second header
 * takes over with the course name, its key facts and the main button.
 */
export function SectionNav({
  sections,
  title,
  facts,
  action,
  barAction,
}: {
  sections: { id: string; label: string; mobileOnly?: boolean }[];
  title: string;
  facts: string[];
  action: React.ReactNode;
  barAction: React.ReactNode;
}) {
  const [active, setActive] = useState(sections[0]?.id);
  const [scrolled, setScrolled] = useState(false);
  const inline = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      // Hidden sections have no box, so they can't be the one being read.
      const visible = sections.filter(
        ({ id }) => document.getElementById(id)?.offsetParent
      );
      let current = visible[0]?.id;
      for (const { id } of visible) {
        const top = document.getElementById(id)!.getBoundingClientRect().top;
        if (top <= 200) current = id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) current = visible[visible.length - 1]?.id;
      setActive(current);
      setScrolled((inline.current?.getBoundingClientRect().top ?? 999) <= 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  const links = (idle: string, current: string) =>
    sections.map(({ id, label, mobileOnly }) => (
      <a
        key={id}
        href={`#${id}`}
        aria-current={active === id ? "location" : undefined}
        className={`${mobileOnly ? "lg:hidden " : ""}shrink-0 px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
          active === id ? current : idle
        }`}
      >
        {label}
      </a>
    ));

  return (
    <>
      <nav
        ref={inline}
        aria-label="Course sections"
        className="flex items-center gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-soft"
      >
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto no-scrollbar">
          {links(
            "rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground",
            "rounded-xl bg-secondary/12 text-secondary"
          )}
        </div>
        {action}
      </nav>

      <div
        className={`fixed inset-x-0 top-16 sm:top-[72px] z-40 !mt-0 border-b-2 border-amber-400 bg-[#0B1F3A] text-white shadow-elevated transition-all duration-300 ${
          scrolled ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0"
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 pt-3 pb-1">
            <div className="min-w-0">
              <p className="truncate text-sm sm:text-lg font-extrabold tracking-tight">
                {title}
              </p>
              <p className="truncate text-[11px] sm:text-xs font-medium text-sky-200">
                {facts.join("  •  ")}
              </p>
            </div>
            {barAction}
          </div>
          <nav
            aria-label="Course quick menu"
            className="flex gap-1 overflow-x-auto no-scrollbar"
          >
            {links(
              "border-b-2 border-transparent text-slate-300 hover:text-white",
              "border-b-2 border-amber-400 text-white"
            )}
          </nav>
        </div>
      </div>
    </>
  );
}

/**
 * A sticky column that may be taller than the window: it scrolls along until its
 * end is in view and then stays there, without an inner scrollbar.
 */
export function StickyColumn({ children }: { children: React.ReactNode }) {
  const column = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = column.current;
    if (!element) return;
    const place = () => {
      // Clear of both headers.
      const top = Math.min(188, window.innerHeight - element.offsetHeight - 16);
      element.style.top = `${top}px`;
    };
    const observer = new ResizeObserver(place);
    observer.observe(element);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  return (
    <div ref={column} className="space-y-5 lg:sticky lg:top-[188px]">
      {children}
    </div>
  );
}

/**
 * Shows the first block of the overview, and the rest when asked for. The HTML
 * was cleaned when it was saved and read.
 */
export function ReadMore({ html }: { html: string }) {
  const [all, setAll] = useState(false);
  const blocks = html.match(/<(p|h[234]|ul|ol|blockquote)\b/g)?.length ?? 0;
  return (
    <div className="max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
      <div
        className={`rich-text mt-3 ${all ? "" : "[&>*:not(:first-child)]:hidden"}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {blocks > 1 && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll(!all)}
          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-secondary cursor-pointer hover:underline"
        >
          {all ? "Show less" : "Read the full overview"}
          <ChevronDown
            className={`w-4 h-4 transition-transform ${all ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </div>
  );
}

export function ToolChips({ tools }: { tools: string[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? tools : tools.slice(0, 10);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {shown.map((tool, i) => (
        <span
          key={i}
          className="rounded-lg border border-secondary/20 bg-secondary/10 px-3 py-1.5 text-xs font-semibold text-secondary"
        >
          {tool}
        </span>
      ))}
      {tools.length > 10 && (
        <button
          type="button"
          onClick={() => setAll(!all)}
          className="text-xs font-semibold text-secondary underline cursor-pointer"
        >
          {all ? "Show less" : `+${tools.length - 10} More`}
        </button>
      )}
    </div>
  );
}

// The number is already shown beside each lesson.
const lessonName = (title: string) =>
  title.replace(/^\s*(lesson|module)\s*\d+\s*[:.\-–]\s*/i, "");

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function Curriculum({
  modules,
  note,
}: {
  modules: CourseModule[];
  note: string;
}) {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const allOpen = open.size === modules.length;
  const topicCount = modules.reduce((sum, m) => sum + m.topics.length, 0);
  const toggle = (i: number) => {
    const next = new Set(open);
    if (!next.delete(i)) next.add(i);
    setOpen(next);
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight text-foreground">
            Curriculum
          </h2>
          <p className="mt-1 text-xs sm:text-sm font-semibold text-secondary">
            {count(modules.length, "lesson")}
            {topicCount > 0 && ` • ${count(topicCount, "topic")}`}
          </p>
        </div>
        <Button
          type="button"
          variant="soft"
          size="sm"
          onClick={() =>
            setOpen(new Set(allOpen ? [] : modules.map((_, i) => i)))
          }
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </Button>
      </div>
      {note && (
        <p className="mt-3 text-sm text-muted-foreground whitespace-pre-line">
          {note}
        </p>
      )}

      <ol className="mt-5">
        {modules.map((lesson, i) => {
          const isOpen = open.has(i);
          const name = lessonName(lesson.title) || `Lesson ${i + 1}`;
          const preview = lesson.topics
            .map((t) => t.title)
            .filter(Boolean)
            .join(" · ");
          const expandable = lesson.topics.length > 0;
          return (
            <li key={i} className="relative flex gap-3 sm:gap-4 pb-3 last:pb-0">
              {/* The line that joins one lesson to the next */}
              {i < modules.length - 1 && (
                <span
                  aria-hidden
                  className="absolute left-[17px] sm:left-[19px] top-12 bottom-0 w-px bg-secondary/25"
                />
              )}
              <span
                aria-hidden
                className={`mt-2.5 flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border text-xs sm:text-sm font-extrabold transition-colors ${
                  isOpen
                    ? "border-transparent bg-secondary text-white shadow-soft"
                    : "border-secondary/30 bg-secondary/10 text-secondary"
                }`}
              >
                {i + 1}
              </span>
              <div
                className={`min-w-0 flex-1 overflow-hidden rounded-2xl border transition-all ${
                  isOpen
                    ? "border-secondary/45 bg-secondary/[0.04] shadow-soft"
                    : "border-border bg-background/75 hover:border-secondary/40"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={expandable ? isOpen : undefined}
                    disabled={!expandable}
                    onClick={() => toggle(i)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left enabled:cursor-pointer"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm sm:text-[15px] font-bold text-foreground">
                        {name}
                      </span>
                      {preview && (
                        <span
                          className={`mt-0.5 block text-xs font-normal text-muted-foreground ${isOpen ? "" : "line-clamp-1"}`}
                        >
                          {isOpen
                            ? count(lesson.topics.length, "topic")
                            : preview}
                        </span>
                      )}
                    </span>
                    {expandable && (
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-secondary transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    )}
                  </button>
                </h3>
                {isOpen && expandable && (
                  <div className="grid gap-2.5 px-3 pb-3 sm:grid-cols-2">
                    {lesson.topics.map((topic, j) => (
                      <div
                        key={j}
                        className="rounded-xl border border-border/70 bg-card p-3.5 sm:last:odd:col-span-2"
                      >
                        {topic.title && (
                          <h4 className="text-sm font-bold text-foreground">
                            {topic.title}
                          </h4>
                        )}
                        {topic.points.length > 0 && (
                          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                            {topic.points.map((point, k) => (
                              <li key={k} className="flex gap-2">
                                <span
                                  aria-hidden
                                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary/60"
                                />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/**
 * The course banner: one slide for each lesson. It moves on by itself, and
 * waits while the reader is pointing at it or has focus inside.
 */
export function LessonSlider({
  modules,
  courseImage,
  courseTitle,
}: {
  modules: CourseModule[];
  /** Used by a lesson that has no picture of its own. */
  courseImage: string;
  courseTitle: string;
}) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const touchStart = useRef<number | null>(null);
  const total = modules.length;

  useEffect(() => {
    if (held || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setIndex((index + 1) % total), 4500);
    return () => window.clearTimeout(timer);
  }, [held, index, total]);

  const step = (by: number) => setIndex((index + by + total) % total);
  const name = (i: number) => lessonName(modules[i].title) || `Lesson ${i + 1}`;
  // Only the slides beside the current one are fetched.
  const near = (i: number) =>
    Math.min(Math.abs(i - index), total - Math.abs(i - index)) <= 1;
  const arrow =
    "absolute top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/55 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-slate-900 cursor-pointer";

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={`${courseTitle} lessons`}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="overflow-hidden rounded-3xl bg-slate-950 text-white shadow-elevated"
    >
      <div
        className="relative aspect-[16/9] overflow-hidden"
        onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStart.current === null) return;
          const moved = e.changedTouches[0].clientX - touchStart.current;
          touchStart.current = null;
          if (Math.abs(moved) > 40 && total > 1) step(moved < 0 ? 1 : -1);
        }}
      >
        <div
          className="flex h-full transition-transform duration-700 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {modules.map((lesson, i) => (
            <div
              key={i}
              aria-hidden={i !== index}
              className="relative h-full w-full shrink-0"
            >
              {near(i) && (
                <Image
                  src={
                    lesson.image_id
                      ? `/api/media/${lesson.image_id}`
                      : courseImage
                  }
                  alt={name(i)}
                  fill
                  priority={i === 0}
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 44vw"
                  className="object-cover"
                />
              )}
            </div>
          ))}
        </div>
        {total > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous lesson"
              onClick={() => step(-1)}
              className={`${arrow} left-3`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Next lesson"
              onClick={() => step(1)}
              className={`${arrow} right-3`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      <div className="p-4">
        {/* The text leads to the full list */}
        <a href="#curriculum" className="group/lesson block">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-sky-300">
            Lesson {index + 1} of {total}
          </span>
          <span className="block line-clamp-1 text-sm font-bold group-hover/lesson:underline">
            {name(index)}
          </span>
        </a>
        {total > 1 && (
          <div className="mt-1.5 flex gap-1">
            {modules.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show lesson ${i + 1}`}
                aria-current={i === index || undefined}
                onClick={() => setIndex(i)}
                className="group/dot flex-1 py-1.5 cursor-pointer"
              >
                <span
                  className={`block h-1 rounded-full transition-colors ${i <= index ? "bg-sky-400" : "bg-white/20 group-hover/dot:bg-white/50"}`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const formatDate = (date: string) => {
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
};

export function UpcomingClasses({ classes }: { classes: UpcomingClass[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? classes : classes.slice(0, 3);
  return (
    <div className="rounded-2xl bg-secondary/10 p-5">
      <h2 className="text-base font-bold text-foreground mb-3">
        Upcoming Classes ({classes.length})
      </h2>
      <ul className="space-y-3">
        {shown.map((item, i) => (
          <li key={i}>
            <p className="text-sm font-semibold text-foreground">
              {formatDate(item.date)}
            </p>
            <p className="text-xs text-muted-foreground">{item.times}</p>
          </li>
        ))}
      </ul>
      {classes.length > 3 && (
        <button
          type="button"
          onClick={() => setAll(!all)}
          className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-secondary cursor-pointer"
        >
          {all ? "Show fewer" : `See ${classes.length - 3} more classes`}
          <ArrowRight className="w-3.5 h-3.5 rotate-90" />
        </button>
      )}
    </div>
  );
}
