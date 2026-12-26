import type { CourseDetails } from "./course-details";

export interface HeroStat {
  id: number;
  label: string;
  value: number;
  suffix: string;
  icon_name: string;
  display_order: number;
  is_active: boolean;
}

export interface ServiceItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  icon_name: string;
  link: string;
  image_id: number | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
}

export interface ProjectItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  description: string;
  technologies: string[];
  image_id: number | null;
  image: string;
  project_url: string | null;
  is_featured: boolean;
  display_order: number;
  is_active: boolean;
}

export interface CourseItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  category_icon: string;
  categoryIcon: string;
  description: string;
  image_id: number | null;
  image: string;
  is_featured: boolean;
  recommended: boolean;
  duration: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "All Levels";
  highlights: string[];
  details: CourseDetails;
  created_at: string;
  updated_at: string;
  display_order: number;
  is_active: boolean;
}

interface BlogSection {
  heading: string;
  body: string;
  bullets?: string[];
  code?: {
    language: string;
    code: string;
  };
}

export interface BlogPostItem {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  published_date: string;
  readTime: string;
  read_time: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  author_name: string;
  author_role: string;
  author_avatar_id: number | null;
  image_id: number | null;
  image: string;
  featured: boolean;
  is_featured: boolean;
  is_published: boolean;
  tags: string[];
  content: {
    intro: string;
    sections: BlogSection[];
    conclusion: string;
  };
}

export interface TeamMemberItem {
  id: number;
  name: string;
  role: string;
  image_id: number | null;
  image: string;
  display_order: number;
  is_active: boolean;
}

export interface CourseInquiryItem {
  id: number;
  course_id: number | null;
  course_title: string;
  name: string;
  email: string;
  phone: string;
  notes: string | null;
  request_type: "inquiry" | "enrollment";
  status: "new" | "contacted" | "enrolled" | "closed";
  created_at: string;
}

export interface ContactMessageItem {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "replied";
  created_at: string;
}
