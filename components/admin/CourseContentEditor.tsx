"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Circle,
  ExternalLink,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DbImageUpload } from "@/components/admin/DbImageUpload";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SeoFields } from "@/components/admin/SeoFields";
import { TagSelect } from "@/components/admin/TagSelect";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import type { CourseDetails } from "@/lib/course-details";
import type { CourseInquiryItem, CourseItem } from "@/lib/types";

const TABS = [
  "Overview",
  "Curriculum",
  "Why this course",
  "Classes & fee",
  "Success stories",
  "FAQs",
  "SEO",
] as const;
type Tab = (typeof TABS)[number];

function Field({
  label,
  value,
  onChange,
  rows,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  const props = {
    value,
    placeholder,
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => onChange(e.target.value),
  };
  return (
    <label className="block">
      <span className="block text-xs font-semibold mb-1">{label}</span>
      {rows ? <Textarea rows={rows} {...props} /> : <Input {...props} />}
    </label>
  );
}

/** A list edited as one item per line. Blank lines are dropped on save. */
function Lines({
  value,
  onChange,
  ...rest
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <Field
      {...rest}
      rows={rest.rows ?? 4}
      value={value.join("\n")}
      onChange={(next) => onChange(next.split("\n"))}
    />
  );
}

function Repeater<T>({
  items,
  onChange,
  blank,
  noun,
  summary,
  render,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  blank: T;
  noun: string;
  /** What a closed item is known by. */
  summary: (item: T) => string;
  render: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  // Items start closed. One entry per item, moved and removed along with it.
  const [opened, setOpened] = useState<boolean[]>([]);
  const isOpen = (i: number) => Boolean(opened[i]);
  const flags = () => items.map((_, i) => isOpen(i));
  const toggle = (i: number) =>
    setOpened(flags().map((open, j) => (j === i ? !open : open)));
  const allOpen = items.every((_, i) => isOpen(i));

  const move = (from: number, to: number) => {
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    const open = flags();
    [open[from], open[to]] = [open[to], open[from]];
    setOpened(open);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.length > 1 && (
        <div className="flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={() => setOpened(items.map(() => !allOpen))}>
            {allOpen ? "Collapse all" : "Expand all"} {noun === "class" ? "classes" : `${noun}s`}
          </Button>
        </div>
      )}
      {items.map((item, i) => (
        <div
          key={i}
          className="rounded-xl border border-border bg-muted/30 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-expanded={isOpen(i)}
              onClick={() => toggle(i)}
              className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left cursor-pointer"
            >
              <ChevronDown className={`w-4 h-4 shrink-0 text-secondary transition-transform ${isOpen(i) ? "" : "-rotate-90"}`} />
              <span className="shrink-0 text-xs font-bold text-secondary capitalize">
                {noun} {i + 1}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {summary(item)}
              </span>
            </button>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
                aria-label={`Move ${noun} ${i + 1} up`}
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={i === items.length - 1}
                onClick={() => move(i, i + 1)}
                aria-label={`Move ${noun} ${i + 1} down`}
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive"
                onClick={() => {
                  setOpened(flags().filter((_, j) => j !== i));
                  onChange(items.filter((_, j) => j !== i));
                }}
                aria-label={`Remove ${noun} ${i + 1}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
          {/* Hidden rather than removed, so lists inside keep their state. */}
          <div className={isOpen(i) ? "mt-3 space-y-3" : "hidden"}>
            {render(item, (patch) =>
              onChange(items.map((old, j) => (j === i ? { ...old, ...patch } : old)))
            )}
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          // A new item opens ready to fill in.
          setOpened([...flags(), true]);
          onChange([...items, structuredClone(blank)]);
        }}
      >
        <Plus className="w-3.5 h-3.5" />
        Add {noun}
      </Button>
    </div>
  );
}

export default function CourseContentEditor({ courseId }: { courseId: number }) {
  const router = useRouter();
  const { toast } = useToast();
  const [course, setCourse] = useState<CourseItem | null>(null);
  const [details, setDetails] = useState<CourseDetails | null>(null);
  const [requests, setRequests] = useState<CourseInquiryItem[]>([]);
  const [tab, setTab] = useState<Tab>("Overview");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [knownTools, setKnownTools] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        await apiFetch("/api/auth/me", { credentials: "include" });
      } catch {
        router.replace("/admin/login");
        return;
      }
      try {
        const [{ course }, { inquiries }, { courses }] = await Promise.all([
          apiFetch<{ course: CourseItem }>(`/api/courses/${courseId}/details`),
          apiFetch<{ inquiries: CourseInquiryItem[] }>("/api/course-inquiries"),
          apiFetch<{ courses: CourseItem[] }>("/api/courses?all=true", {
            credentials: "include",
          }),
        ]);
        // Tools already named on any course can be picked again.
        const tools = courses.flatMap((c) => c.details.tools);
        setKnownTools([...new Set(tools)].sort((a, b) => a.localeCompare(b)));
        setCourse(course);
        setDetails(course.details);
        setRequests(inquiries.filter((i) => i.course_id === course.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load course");
      }
    };
    load();
  }, [courseId, router]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!course || !details) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {error || "Loading course..."}
        </p>
        {error && (
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin">Back to admin</Link>
          </Button>
        )}
      </div>
    );
  }

  const set = <K extends keyof CourseDetails>(
    key: K,
    value: CourseDetails[K]
  ) => {
    setDetails({ ...details, [key]: value });
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await apiFetch<{ course: CourseItem }>(
        `/api/courses/${course.id}/details`,
        { method: "PUT", body: JSON.stringify({ details }) }
      );
      // The server drops blank rows, so show what was actually stored.
      setDetails(res.course.details);
      setDirty(false);
      toast({ title: "Course content saved" });
    } catch (err) {
      toast({
        title: "Not saved",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const filled: Record<Tab, boolean> = {
    Overview: Boolean(details.overview),
    Curriculum: details.curriculum.length > 0,
    "Why this course": details.why.length > 0,
    "Classes & fee": details.classes.length > 0 || Boolean(details.fee),
    "Success stories": details.stories.length > 0,
    FAQs: details.faqs.length > 0,
    SEO: Boolean(details.seo.title || details.seo.description || details.seo.content),
  };
  const enrollments = requests.filter((r) => r.request_type === "enrollment");
  const stats = [
    ["Sections filled", `${Object.values(filled).filter(Boolean).length} / ${TABS.length}`],
    ["Modules", details.curriculum.length],
    ["Enrollments", enrollments.length],
    ["Inquiries", requests.length - enrollments.length],
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="container mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="outline" size="icon" asChild>
              <Link
                href="/admin"
                aria-label="Back to admin"
                onClick={(e) => {
                  if (dirty && !window.confirm("Leave without saving?")) {
                    e.preventDefault();
                  }
                }}
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </Button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-extrabold truncate">
                {course.title}
              </h1>
              <p className="text-[11px] text-muted-foreground">
                {dirty ? "Unsaved changes" : "Course page content"}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {course.is_active && (
              <Button variant="outline" size="sm" asChild>
                <a href={`/training/${course.slug}`} target="_blank" rel="noreferrer">
                  View page
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </Button>
            )}
            <Button variant="gradient" size="sm" onClick={save} disabled={saving || !dirty}>
              <Save className="w-3.5 h-3.5" />
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-xl border border-border bg-card p-4">
              <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {label}
              </dt>
              <dd className="text-2xl font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <nav className="lg:col-span-3 flex lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-24">
            {TABS.map((name) => (
              <Button
                key={name}
                type="button"
                variant={tab === name ? "soft" : "ghost"}
                size="sm"
                className="justify-start shrink-0"
                aria-current={tab === name ? "page" : undefined}
                onClick={() => setTab(name)}
              >
                {filled[name] ? (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${tab === name ? "" : "text-secondary"}`}
                  />
                ) : (
                  <Circle className="w-3.5 h-3.5 opacity-60" />
                )}
                {name}
              </Button>
            ))}
          </nav>

          <Card className="lg:col-span-9 border border-border">
            <CardContent className="p-4 sm:p-6 space-y-4">
              <h2 className="text-lg font-bold">{tab}</h2>

              {tab === "Overview" && (
                <>
                  <Field label="Banner subtitle" value={details.tagline} onChange={(v) => set("tagline", v)} placeholder="Learn by building real projects" />
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Field label="Total hours" value={details.hours} onChange={(v) => set("hours", v)} placeholder="68 Hours" />
                    <Field label="Mode" value={details.mode} onChange={(v) => set("mode", v)} placeholder="Physical and online live classes" />
                  </div>
                  <RichTextEditor label="Course overview" value={details.overview} onChange={(v) => set("overview", v)} />
                  <TagSelect label="Tools and terms covered" value={details.tools} suggestions={knownTools} onChange={(v) => set("tools", v)} />
                  <Lines label="Prerequisites (one per line)" rows={3} value={details.prerequisites} onChange={(v) => set("prerequisites", v)} />
                  <Lines label="Who it is for (one per line)" rows={3} value={details.audience} onChange={(v) => set("audience", v)} />
                </>
              )}

              {tab === "Curriculum" && (
                <>
                  <Field label="Note above the curriculum" rows={2} value={details.curriculumNote} onChange={(v) => set("curriculumNote", v)} />
                  <Repeater
                    noun="lesson"
                    summary={(lesson) => lesson.title.replace(/^lesson\s*\d+\s*[:.\-–]\s*/i, "")}
                    items={details.curriculum}
                    onChange={(v) => set("curriculum", v)}
                    blank={{ title: "", image_id: null, topics: [] }}
                    render={(lesson, update) => (
                      <>
                        <Field label="Lesson title" value={lesson.title} onChange={(title) => update({ title })} placeholder="Lesson 1: Introduction" />
                        <DbImageUpload label="Banner slide image (wide 16:9 pictures fit best)" imageId={lesson.image_id} onChange={(image_id) => update({ image_id })} />
                        <div className="pl-3 border-l-2 border-border">
                          <Repeater
                            noun="topic"
                            summary={(topic) => topic.title}
                            items={lesson.topics}
                            onChange={(topics) => update({ topics })}
                            blank={{ title: "", points: [] }}
                            render={(topic, updateTopic) => (
                              <>
                                <Field label="Topic title" value={topic.title} onChange={(title) => updateTopic({ title })} placeholder="1.1 Getting started" />
                                <Lines label="Points (one per line)" rows={3} value={topic.points} onChange={(points) => updateTopic({ points })} />
                              </>
                            )}
                          />
                        </div>
                      </>
                    )}
                  />
                </>
              )}

              {tab === "Why this course" && (
                <>
                  <Repeater
                    noun="reason"
                    summary={(reason) => reason.title}
                    items={details.why}
                    onChange={(v) => set("why", v)}
                    blank={{ title: "", text: "" }}
                    render={(reason, update) => (
                      <>
                        <Field label="Heading" value={reason.title} onChange={(title) => update({ title })} />
                        <Field label="Explanation" rows={2} value={reason.text} onChange={(text) => update({ text })} />
                      </>
                    )}
                  />
                  <Field label="Certificate" rows={3} value={details.certificate} onChange={(v) => set("certificate", v)} placeholder="What students receive on completion" />
                </>
              )}

              {tab === "Classes & fee" && (
                <>
                  <Repeater
                    noun="class"
                    summary={(item) => item.date}
                    items={details.classes}
                    onChange={(v) => set("classes", v)}
                    blank={{ date: "", times: "" }}
                    render={(item, update) => (
                      <div className="grid sm:grid-cols-2 gap-3">
                        <label className="block">
                          <span className="block text-xs font-semibold mb-1">Start date</span>
                          <Input type="date" value={item.date} onChange={(e) => update({ date: e.target.value })} />
                        </label>
                        <Field label="Time slots" value={item.times} onChange={(times) => update({ times })} placeholder="7:00 - 8:30 AM, 5:00 - 6:30 PM" />
                      </div>
                    )}
                  />
                  <Field label="Regular schedule" value={details.schedule} onChange={(v) => set("schedule", v)} />
                  <Field label="Course fee" value={details.fee} onChange={(v) => set("fee", v)} />
                </>
              )}

              {tab === "Success stories" && (
                <>
                  <p className="text-xs text-muted-foreground">
                    Add only real students who agreed to be named.
                  </p>
                  <Repeater
                    noun="student"
                    summary={(story) => story.name}
                    items={details.stories}
                    onChange={(v) => set("stories", v)}
                    blank={{ name: "", image_id: null, course: "", education: "", company: "", position: "" }}
                    render={(story, update) => (
                      <>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <Field label="Name" value={story.name} onChange={(name) => update({ name })} />
                          <Field label="Course taken" value={story.course} onChange={(course) => update({ course })} />
                          <Field label="College / faculty" value={story.education} onChange={(education) => update({ education })} />
                          <Field label="Working at" value={story.company} onChange={(company) => update({ company })} />
                          <Field label="Position" value={story.position} onChange={(position) => update({ position })} />
                        </div>
                        <DbImageUpload label="Photo" imageId={story.image_id} onChange={(image_id) => update({ image_id })} />
                      </>
                    )}
                  />
                </>
              )}

              {tab === "SEO" && (
                <SeoFields value={details.seo} onChange={(v) => set("seo", v)} />
              )}

              {tab === "FAQs" && (
                <Repeater
                  noun="question"
                  summary={(faq) => faq.question}
                  items={details.faqs}
                  onChange={(v) => set("faqs", v)}
                  blank={{ question: "", answer: "" }}
                  render={(faq, update) => (
                    <>
                      <Field label="Question" value={faq.question} onChange={(question) => update({ question })} />
                      <Field label="Answer" rows={3} value={faq.answer} onChange={(answer) => update({ answer })} />
                    </>
                  )}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
