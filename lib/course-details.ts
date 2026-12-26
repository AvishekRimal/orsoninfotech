import { toHtml } from "@/lib/html";
import { normalizeSeo, type SeoContent } from "@/lib/seo";

/** The long-form content of a course page. Every field is optional. */
export interface CurriculumTopic {
  title: string;
  points: string[];
}
export interface CourseModule {
  title: string;
  /** The lesson's slide in the course banner. */
  image_id: number | null;
  topics: CurriculumTopic[];
}
export interface UpcomingClass {
  date: string;
  times: string;
}
export interface TitledText {
  title: string;
  text: string;
}
export interface SuccessStory {
  name: string;
  image_id: number | null;
  course: string;
  education: string;
  company: string;
  position: string;
}
export interface CourseFaq {
  question: string;
  answer: string;
}

export interface CourseDetails {
  seo: SeoContent;
  tagline: string;
  hours: string;
  mode: string;
  overview: string;
  outcomes: string[];
  tools: string[];
  curriculumNote: string;
  curriculum: CourseModule[];
  prerequisites: string[];
  audience: string[];
  classes: UpcomingClass[];
  schedule: string;
  fee: string;
  why: TitledText[];
  certificate: string;
  stories: SuccessStory[];
  faqs: CourseFaq[];
}

type Raw = Record<string, unknown>;

const mediaId = (value: unknown) =>
  Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const list = (value: unknown) =>
  Array.isArray(value) ? value.map(text).filter(Boolean) : [];
const object = (value: unknown): Raw =>
  value && typeof value === "object" ? (value as Raw) : {};
const rows = (value: unknown) => (Array.isArray(value) ? value.map(object) : []);

function normalizeTopic(value: unknown): CurriculumTopic {
  // The first version stored a topic as a plain string.
  if (typeof value === "string") return { title: value.trim(), points: [] };
  const topic = object(value);
  return { title: text(topic.title), points: list(topic.points) };
}

/** Accept the stored JSON or a request body and return a complete object. */
export function normalizeCourseDetails(value: unknown): CourseDetails {
  let source = value;
  if (typeof source === "string") {
    try {
      source = JSON.parse(source);
    } catch {
      source = null;
    }
  }
  const d = object(source);
  return {
    tagline: text(d.tagline),
    hours: text(d.hours),
    mode: text(d.mode),
    overview: toHtml(d.overview),
    seo: normalizeSeo(d.seo),
    outcomes: list(d.outcomes),
    tools: list(d.tools),
    curriculumNote: text(d.curriculumNote),
    curriculum: rows(d.curriculum)
      .map((m) => ({
        title: text(m.title),
        image_id: mediaId(m.image_id),
        topics: (Array.isArray(m.topics) ? m.topics : [])
          .map(normalizeTopic)
          .filter((t) => t.title || t.points.length),
      }))
      .filter((m) => m.title || m.topics.length),
    prerequisites: list(d.prerequisites),
    audience: list(d.audience),
    classes: rows(d.classes)
      .map((c) => ({ date: text(c.date), times: text(c.times) }))
      .filter((c) => c.date),
    schedule: text(d.schedule),
    fee: text(d.fee),
    why: rows(d.why)
      .map((w) => ({ title: text(w.title), text: text(w.text) }))
      .filter((w) => w.title || w.text),
    certificate: text(d.certificate),
    stories: rows(d.stories)
      .map((s) => ({
        name: text(s.name),
        image_id: mediaId(s.image_id),
        course: text(s.course),
        education: text(s.education),
        company: text(s.company),
        position: text(s.position),
      }))
      .filter((s) => s.name),
    faqs: rows(d.faqs)
      .map((f) => ({ question: text(f.question), answer: text(f.answer) }))
      .filter((f) => f.question && f.answer),
  };
}
