import { cache } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Laptop,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  Curriculum,
  LessonSlider,
  ReadMore,
  RequestButton,
  SectionNav,
  StickyColumn,
  ToolChips,
  UpcomingClasses,
} from "@/components/course/CourseSections";
import SeoArticle from "@/components/shared/SeoArticle";
import { fetchCourseBySlug } from "@/lib/server/queries";
import type { TitledText } from "@/lib/course-details";

export const dynamic = "force-dynamic";

const getCourse = cache(fetchCourseBySlug);

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const data = await getCourse((await params).slug);
  if (!data) return { title: "Course Not Found | Orson InfoTech" };
  return {
    title:
      data.course.details.seo.title ||
      `${data.course.title} | Orson InfoTech Training`,
    description:
      data.course.details.seo.description ||
      data.course.details.tagline ||
      data.course.description,
    keywords: data.course.details.seo.keywords || undefined,
  };
}

const shortDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kathmandu",
  });

// The same box as the header, so the edges line up at every width.
const CONTAINER = "container mx-auto px-4 sm:px-6 lg:px-8";
const PANEL =
  "scroll-mt-44 rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-soft";
const CHIP =
  "inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-3 py-2 text-[13px] font-bold text-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:border-secondary/50";
const HEADING = "text-lg sm:text-2xl font-extrabold tracking-tight text-foreground";

function WhyList({ reasons, group }: { reasons: TitledText[]; group: string }) {
  return (
    <div className="mt-3 divide-y divide-border/70">
      {reasons.map((reason, i) => (
        // A shared name keeps one reason open at a time. The sidebar and
        // small-screen copies need different names.
        <details key={i} name={group} open={i === 0} className="group">
          <summary className="flex items-center gap-3 py-2.5 cursor-pointer list-none text-sm font-semibold text-foreground">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-secondary/12 text-[11px] font-extrabold text-secondary group-open:bg-secondary group-open:text-white">
              {i + 1}
            </span>
            <span className="flex-1">{reason.title || reason.text}</span>
            <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          {reason.title && (
            <p className="pb-3 pl-9 text-sm leading-relaxed text-muted-foreground">
              {reason.text}
            </p>
          )}
        </details>
      ))}
    </div>
  );
}

function ListCard({
  icon: Icon,
  title,
  items,
}: {
  icon: LucideIcon;
  title: string;
  items: string[];
}) {
  if (!items.length) return null;
  return (
    // Alone in its row, it takes the whole width.
    <section className="only:md:col-span-2 rounded-3xl border border-secondary/20 bg-secondary/[0.05] p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-white">
          <Icon className="w-5 h-5" />
        </span>
        <h2 className="text-base font-extrabold tracking-tight text-foreground">
          {title}
        </h2>
      </div>
      <ul className="mt-4 divide-y divide-secondary/15">
        {items.map((item, i) => (
          <li
            key={i}
            className="flex gap-2.5 py-2.5 text-sm text-muted-foreground first:pt-0 last:pb-0"
          >
            <ChevronRight className="mt-0.5 w-4 h-4 shrink-0 text-secondary" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function CourseDetailPage({ params }: PageProps) {
  const data = await getCourse((await params).slug);
  if (!data) notFound();

  const { course, related } = data;
  const { details } = course;
  const stories = details.stories;

  const hasOverview = Boolean(
      details.prerequisites.length ||
      details.audience.length
  );
  // The menu only offers sections that have something in them.
  const sections = [
    { id: "overview", label: "Before you start", show: hasOverview },
    { id: "curriculum", label: "Curriculum", show: details.curriculum.length > 0 },
    {
      id: "why",
      label: "Why this course",
      show: details.why.length > 0,
      // On wide screens it is always on view in the sidebar.
      mobileOnly: true,
    },
    { id: "classes", label: "Classes", show: details.classes.length > 0 },
    { id: "stories", label: "Success stories", show: stories.length > 0 },
    { id: "faqs", label: "FAQs", show: details.faqs.length > 0 },
  ]
    .filter((s) => s.show)
    .map(({ id, label, mobileOnly }) => ({ id, label, mobileOnly }));

  const facts = [
    { icon: Calendar, label: "Duration", value: course.duration },
    { icon: Clock, label: "Total hours", value: details.hours },
    { icon: BarChart3, label: "Level", value: course.level },
    { icon: Laptop, label: "Mode", value: details.mode },
    { icon: CalendarClock, label: "Schedule", value: details.schedule },
    { icon: Wallet, label: "Course fee", value: details.fee },
  ].filter((fact) => fact.value);

  return (
    <div className="relative bg-background pt-16 lg:pt-[72px]">
      {/* Same soft grid and glow as the home banner */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden"
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.06)_1px,transparent_1px)] bg-[size:2.75rem_2.75rem] [mask-image:linear-gradient(to_bottom,#000_40%,transparent)]" />
        <div className="absolute -top-24 right-1/4 h-[420px] w-[640px] rounded-full bg-gradient-to-br from-blue-500/20 via-sky-400/10 to-transparent blur-[120px]" />
      </div>

      <div
        className={`${CONTAINER} relative py-8 sm:py-10 grid gap-6 lg:gap-x-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr]`}
      >
        {/* TITLE */}
        <header className="lg:col-span-12">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground mb-6"
          >
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/training" className="hover:text-foreground">
              Training
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="font-medium text-foreground">{course.title}</span>
          </nav>

          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_44%] lg:gap-10">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                {course.category && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-secondary/25 bg-card/85 px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-soft backdrop-blur-md">
                    <Sparkles className="w-3.5 h-3.5 text-secondary" />
                    {course.category}
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  Updated {shortDate(course.updated_at)}
                </span>
              </div>
              <h1 className="mt-4 text-3xl sm:text-4xl xl:text-5xl font-extrabold leading-[1.1] tracking-tight">
                <span className="gradient-text">{course.title}</span>
              </h1>
              {details.tagline && (
                <p className="mt-4 text-base sm:text-lg font-semibold text-foreground">
                  {details.tagline}
                </p>
              )}
              {details.overview ? (
                <ReadMore html={details.overview} />
              ) : (
                <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {course.description}
                </p>
              )}
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {facts.map(({ icon: Icon, label, value }) => (
                  <li
                    key={label}
                    title={label}
                    className={CHIP}
                  >
                    <Icon aria-hidden className="w-4 h-4 text-secondary" />
                    <span className="sr-only">{label}: </span>
                    {value}
                  </li>
                ))}
                {details.curriculum.length > 0 && (
                  <li>
                    <a
                      href="#curriculum"
                      className={`${CHIP} group border-secondary/40 text-secondary`}
                    >
                      <BookOpen aria-hidden className="w-4 h-4" />
                      {details.curriculum.length} lessons
                      <ArrowRight
                        aria-hidden
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                      />
                    </a>
                  </li>
                )}
              </ul>

              {details.tools.length > 0 && (
                <div className="mt-6 border-t border-border pt-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Tools you will work with
                  </p>
                  <div className="mt-2.5">
                    <ToolChips tools={details.tools} />
                  </div>
                </div>
              )}
            </div>

            {details.curriculum.length > 0 ? (
              <LessonSlider
                modules={details.curriculum}
                courseImage={course.image}
                courseTitle={course.title}
              />
            ) : (
              <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-muted shadow-elevated">
                <Image
                  src={course.image}
                  alt={course.title}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 44vw"
                  className="object-cover"
                />
              </div>
            )}
          </div>
        </header>

        {/* SIDEBAR, on wide screens */}
        {details.why.length > 0 && (
          <aside className="hidden lg:block lg:col-span-4 lg:col-start-9 lg:row-start-2 2xl:col-span-3 2xl:col-start-10">
          <StickyColumn>
            <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
              <h2 className="text-base font-extrabold tracking-tight text-foreground">
                Why this course
              </h2>
              <WhyList reasons={details.why} group="why-sidebar" />
            </div>
          </StickyColumn>
          </aside>
        )}

        {/* CONTENT */}
        <div
          className={`min-w-0 space-y-6 lg:row-start-2 ${
            details.why.length
              ? "lg:col-span-8 2xl:col-span-9"
              : "lg:col-span-12"
          }`}
        >
          <SectionNav
            sections={sections}
            title={course.title}
            facts={facts.map((fact) => fact.value)}
            action={
              <RequestButton
                courseId={course.id}
                courseTitle={course.title}
                requestType="inquiry"
                variant="gradient"
                className="group shrink-0 px-3 sm:px-4 shadow-elevated"
              >
                Send Inquiry
                <ArrowRight className="hidden sm:block w-4 h-4 transition-transform group-hover:translate-x-1" />
              </RequestButton>
            }
            barAction={
              <RequestButton
                courseId={course.id}
                courseTitle={course.title}
                requestType="inquiry"
                size="lg"
                className="group shrink-0 px-4 sm:px-8 bg-amber-400 text-slate-950 font-extrabold shadow-[0_0_24px_rgba(251,191,36,0.45)] hover:bg-amber-300 hover:-translate-y-0.5"
              >
                Send Inquiry
                <ArrowRight className="hidden sm:block w-4 h-4 transition-transform group-hover:translate-x-1" />
              </RequestButton>
            }
          />

          {sections.length === 0 && (
            <section className={PANEL}>
              <h2 className={HEADING}>Course outline</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                The detailed curriculum and class schedule are available on
                request.
              </p>
            </section>
          )}

          {hasOverview && (
            <div id="overview" className="scroll-mt-44 space-y-6">
              {(details.prerequisites.length > 0 ||
                details.audience.length > 0) && (
                <div className="grid gap-6 md:grid-cols-2">
                  <ListCard
                    icon={ClipboardCheck}
                    title="Before you start"
                    items={details.prerequisites}
                  />
                  <ListCard
                    icon={Users}
                    title="Who it is for"
                    items={details.audience}
                  />
                </div>
              )}
            </div>
          )}

          {details.curriculum.length > 0 && (
            <section id="curriculum" className={PANEL}>
              <Curriculum
                modules={details.curriculum}
                note={details.curriculumNote}
              />
            </section>
          )}

          {details.why.length > 0 && (
            <section id="why" className={`${PANEL} lg:hidden`}>
              <h2 className={HEADING}>Why this course</h2>
              <WhyList reasons={details.why} group="why-inline" />
            </section>
          )}

          {details.classes.length > 0 && (
            <section id="classes" className="scroll-mt-44">
              <UpcomingClasses classes={details.classes} />
            </section>
          )}

          {details.certificate && (
            <section className={`${PANEL} flex items-start gap-4`}>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-secondary/20 bg-secondary/12">
                <Award className="w-6 h-6 text-secondary" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Certificate
                </h2>
                <p className="mt-1 text-sm text-muted-foreground whitespace-pre-line">
                  {details.certificate}
                </p>
              </div>
            </section>
          )}

          {stories.length > 0 && (
            <section id="stories" className={PANEL}>
              <h2 className={`${HEADING} mb-4`}>Success stories</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {stories.map((story, i) => (
                  <article
                    key={i}
                    className="flex gap-3 rounded-2xl border border-border/60 bg-background/75 p-4"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-secondary/15">
                      {story.image_id ? (
                        <Image
                          src={`/api/media/${story.image_id}`}
                          alt={story.name}
                          fill
                          unoptimized
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center font-bold text-secondary">
                          {story.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 text-xs text-muted-foreground">
                      <h3 className="text-sm font-bold text-foreground">
                        {story.name}
                      </h3>
                      {(story.position || story.company) && (
                        <p className="font-semibold text-secondary">
                          {[story.position, story.company]
                            .filter(Boolean)
                            .join(" at ")}
                        </p>
                      )}
                      {story.course && <p>Course: {story.course}</p>}
                      {story.education && <p>{story.education}</p>}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {details.faqs.length > 0 && (
            <section id="faqs" className={PANEL}>
              <h2 className={`${HEADING} mb-3`}>Frequently asked questions</h2>
              <div className="divide-y divide-border">
                {details.faqs.map((faq, i) => (
                  <details key={i} className="group py-3.5">
                    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none text-sm font-semibold text-foreground">
                      {faq.question}
                      <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}
          <SeoArticle seo={details.seo} className={PANEL} />
        </div>
      </div>

      {related.length > 0 && (
        <section className={`${CONTAINER} relative pb-12 sm:pb-16 pt-4`}>
          <h2 className={`${HEADING} mb-5`}>Related courses</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/training/${item.slug}`}
                className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all hover:-translate-y-0.5 hover:border-secondary/40 hover:shadow-elevated"
              >
                <div className="relative aspect-[16/9]">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <h3 className="text-sm font-bold text-foreground group-hover:text-secondary">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.duration} • {item.level}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-secondary" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
