import bcrypt from "bcryptjs";
import { env } from "../config/env";
import { DbRow, DbUpsertResult, getPool } from "./pool";
import { COURSES } from "../../../lib/training";
import { BLOG_POSTS } from "../../../lib/blog";
import { toSlug } from "../utils/slug";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function createSvgArtworkBuffer(
  title: string,
  subtitle: string,
  accentA: string,
  accentB: string
): Buffer {
  const safeTitle = escapeXml(title.slice(0, 34));
  const safeSub = escapeXml(subtitle.slice(0, 28));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accentA}" />
      <stop offset="100%" stop-color="${accentB}" />
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="500" fill="url(#bg)"/>
  <rect width="800" height="500" fill="url(#grid)"/>
  <circle cx="670" cy="100" r="160" fill="rgba(255,255,255,0.09)"/>
  <circle cx="140" cy="420" r="140" fill="rgba(255,255,255,0.07)"/>
  <rect x="64" y="130" width="160" height="32" rx="16" fill="rgba(255,255,255,0.18)"/>
  <text x="144" y="151" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#ffffff">${safeSub}</text>
  <text x="64" y="235" font-family="Inter, Arial, sans-serif" font-size="34" font-weight="800" fill="#ffffff">${safeTitle}</text>
  <text x="64" y="280" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="500" fill="rgba(255,255,255,0.82)">ORSON INFO TECH • Enterprise Engineering &amp; Training</text>
  <rect x="64" y="340" width="220" height="10" rx="5" fill="rgba(255,255,255,0.35)"/>
  <rect x="64" y="362" width="140" height="10" rx="5" fill="rgba(255,255,255,0.2)"/>
</svg>`;
  return Buffer.from(svg, "utf8");
}

function createAvatarSvgBuffer(name: string, color: string): Buffer {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <rect width="200" height="200" rx="100" fill="${color}"/>
  <text x="100" y="114" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="64" font-weight="800" fill="#ffffff">${escapeXml(initials)}</text>
</svg>`;
  return Buffer.from(svg, "utf8");
}

async function insertMedia(
  name: string,
  buffer: Buffer,
  altText: string
): Promise<number> {
  const db = getPool();
  const result = await db.query<DbUpsertResult>(
    "INSERT INTO media_files (original_name, mime_type, size_bytes, data, alt_text) VALUES (?, ?, ?, ?, ?)",
    [name, "image/svg+xml", buffer.length, buffer, altText]
  );
  return Number(result.insertId);
}

const PALETTES: [string, string][] = [
  ["#0F2742", "#2563EB"],
  ["#1E3A8A", "#0284C7"],
  ["#0F172A", "#4F46E5"],
  ["#164E63", "#0D9488"],
  ["#1E293B", "#3B82F6"],
  ["#172554", "#6366F1"],
];

export async function seedDatabaseIfEmpty(): Promise<void> {
  const db = getPool();

  // 1. Admin account
  const adminCountRows = await db.query<DbRow[]>(
    "SELECT COUNT(*) AS cnt FROM admins"
  );
  if (Number(adminCountRows[0]?.cnt || 0) === 0) {
    const hash = await bcrypt.hash(env.adminPassword, 10);
    await db.query(
      "INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      ["Orson Admin", env.adminEmail.toLowerCase(), hash, "admin"]
    );
    console.log(`[Seed] Created default admin: ${env.adminEmail}`);
  }

  // 2. Hero Stats
  const statsCountRows = await db.query<DbRow[]>(
    "SELECT COUNT(*) AS cnt FROM hero_stats"
  );
  if (Number(statsCountRows[0]?.cnt || 0) === 0) {
    const defaultStats = [
      { label: "Projects Delivered", value: 150, suffix: "+", icon_name: "Rocket", display_order: 1 },
      { label: "Happy Clients", value: 50, suffix: "+", icon_name: "Users", display_order: 2 },
      { label: "Years Experience", value: 8, suffix: "+", icon_name: "Trophy", display_order: 3 },
      { label: "Client Satisfaction", value: 98, suffix: "%", icon_name: "Star", display_order: 4 },
    ];
    for (const s of defaultStats) {
      await db.query(
        "INSERT INTO hero_stats (label, value, suffix, icon_name, display_order, is_active) VALUES (?, ?, ?, ?, ?, 1)",
        [s.label, s.value, s.suffix, s.icon_name, s.display_order]
      );
    }
    console.log("[Seed] Seeded hero_stats");
  }

  // 3. Services
  const servicesCountRows = await db.query<DbRow[]>(
    "SELECT COUNT(*) AS cnt FROM services"
  );
  if (Number(servicesCountRows[0]?.cnt || 0) === 0) {
    const defaultServices = [
      {
        title: "Web Development",
        description:
          "Custom web applications built with modern frameworks and best practices for optimal performance.",
        icon_name: "Code",
        link: "/projects",
        display_order: 1,
      },
      {
        title: "Mobile Apps",
        description:
          "Native and cross-platform mobile solutions that deliver seamless user experiences.",
        icon_name: "Smartphone",
        link: "/projects",
        display_order: 2,
      },
      {
        title: "Cloud Solutions",
        description:
          "Scalable cloud infrastructure and migration services for modern businesses.",
        icon_name: "Cloud",
        link: "/projects",
        display_order: 3,
      },
      {
        title: "AI & Machine Learning",
        description:
          "Intelligent solutions powered by cutting-edge AI and ML technologies.",
        icon_name: "Brain",
        link: "/projects",
        display_order: 4,
      },
      {
        title: "IT & Skill Training",
        description:
          "Industry-aligned certification training in AI, Full Stack Development, DevOps, and Data Science.",
        icon_name: "GraduationCap",
        link: "/training",
        display_order: 5,
      },
      {
        title: "Cybersecurity",
        description:
          "Comprehensive security solutions to protect your digital assets.",
        icon_name: "Shield",
        link: "/projects",
        display_order: 6,
      },
    ];

    for (const svc of defaultServices) {
      await db.query(
        "INSERT INTO services (title, slug, description, icon_name, link, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)",
        [
          svc.title,
          toSlug(svc.title),
          svc.description,
          svc.icon_name,
          svc.link,
          svc.display_order,
        ]
      );
    }
    console.log("[Seed] Seeded services");
  }

  // 4. Projects
  const projectsCountRows = await db.query<DbRow[]>(
    "SELECT COUNT(*) AS cnt FROM projects"
  );
  if (Number(projectsCountRows[0]?.cnt || 0) === 0) {
    const defaultProjects = [
      {
        title: "FinanceFlow Dashboard",
        category: "Web Application",
        description:
          "A comprehensive financial analytics dashboard for enterprise clients with real-time data visualization and reporting.",
        technologies: ["React", "Node.js", "MariaDB", "D3.js"],
        is_featured: true,
        display_order: 1,
      },
      {
        title: "HealthTrack Mobile",
        category: "Mobile App",
        description:
          "iOS and Android health tracking application with AI-powered insights and personalized wellness recommendations.",
        technologies: ["React Native", "TensorFlow", "Express"],
        is_featured: true,
        display_order: 2,
      },
      {
        title: "ShopSmart E-commerce",
        category: "E-commerce Platform",
        description:
          "Full-featured e-commerce solution with advanced inventory management and multi-vendor support.",
        technologies: ["Next.js", "TypeScript", "MariaDB"],
        is_featured: true,
        display_order: 3,
      },
      {
        title: "CloudSync Enterprise",
        category: "Cloud Solution",
        description:
          "Scalable cloud infrastructure management platform for enterprise-level deployments.",
        technologies: ["AWS", "Kubernetes", "Terraform"],
        is_featured: false,
        display_order: 4,
      },
      {
        title: "AI Content Studio",
        category: "AI Platform",
        description:
          "AI-powered content creation platform with natural language processing and image generation capabilities.",
        technologies: ["Python", "OpenAI", "FastAPI"],
        is_featured: false,
        display_order: 5,
      },
      {
        title: "SecureVault",
        category: "Cybersecurity",
        description:
          "Enterprise-grade password management and security auditing solution.",
        technologies: ["Go", "Vault", "Zero-Knowledge Encryption"],
        is_featured: false,
        display_order: 6,
      },
    ];

    for (let i = 0; i < defaultProjects.length; i++) {
      const p = defaultProjects[i];
      const [c1, c2] = PALETTES[i % PALETTES.length];
      const mediaId = await insertMedia(
        `${toSlug(p.title)}.svg`,
        createSvgArtworkBuffer(p.title, p.category, c1, c2),
        p.title
      );
      await db.query(
        `INSERT INTO projects
         (title, slug, category, description, technologies, image_id, is_featured, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          p.title,
          toSlug(p.title),
          p.category,
          p.description,
          JSON.stringify(p.technologies),
          mediaId,
          p.is_featured ? 1 : 0,
          p.display_order,
        ]
      );
    }
    console.log("[Seed] Seeded projects with DB images");
  }

  // 5. Training Courses
  const coursesCountRows = await db.query<DbRow[]>(
    "SELECT COUNT(*) AS cnt FROM courses"
  );
  if (Number(coursesCountRows[0]?.cnt || 0) === 0) {
    let featuredAssigned = 0;
    for (let i = 0; i < COURSES.length; i++) {
      const course = COURSES[i];
      const [c1, c2] = PALETTES[i % PALETTES.length];
      const mediaId = await insertMedia(
        `course-${course.id}.svg`,
        createSvgArtworkBuffer(course.title, course.category, c1, c2),
        course.title
      );
      const isFeatured = Boolean(course.recommended && featuredAssigned < 3);
      if (isFeatured) featuredAssigned++;

      await db.query(
        `INSERT INTO courses
         (slug, title, category, category_icon, description, image_id, is_featured, recommended, duration, level, link, enroll_link, highlights, display_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          course.id,
          course.title,
          course.category,
          course.categoryIcon,
          course.description,
          mediaId,
          isFeatured ? 1 : 0,
          course.recommended ? 1 : 0,
          course.duration,
          course.level,
          course.link,
          course.enrollLink,
          JSON.stringify(course.highlights),
          i + 1,
        ]
      );
    }
    console.log(`[Seed] Seeded ${COURSES.length} courses with DB images`);
  }

  // 6. Blog Posts
  const blogsCountRows = await db.query<DbRow[]>(
    "SELECT COUNT(*) AS cnt FROM blog_posts"
  );
  if (Number(blogsCountRows[0]?.cnt || 0) === 0) {
    for (let i = 0; i < BLOG_POSTS.length; i++) {
      const post = BLOG_POSTS[i];
      const [c1, c2] = PALETTES[(i + 2) % PALETTES.length];
      const coverId = await insertMedia(
        `blog-${post.slug}.svg`,
        createSvgArtworkBuffer(post.title, post.category, c1, c2),
        post.title
      );
      const avatarId = await insertMedia(
        `avatar-${toSlug(post.author.name)}.svg`,
        createAvatarSvgBuffer(post.author.name, c2),
        post.author.name
      );

      await db.query(
        `INSERT INTO blog_posts
         (slug, title, excerpt, category, published_date, read_time, author_name, author_role, author_avatar_id, image_id, is_featured, tags, content, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          post.slug,
          post.title,
          post.excerpt,
          post.category,
          post.date,
          post.readTime,
          post.author.name,
          post.author.role,
          avatarId,
          coverId,
          post.featured ? 1 : 0,
          JSON.stringify(post.tags),
          JSON.stringify(post.content),
        ]
      );
    }
    console.log(`[Seed] Seeded ${BLOG_POSTS.length} blog posts with DB images`);
  }

  // 7. Team Members
  const teamCountRows = await db.query<DbRow[]>(
    "SELECT COUNT(*) AS cnt FROM team_members"
  );
  if (Number(teamCountRows[0]?.cnt || 0) === 0) {
    const defaultTeam = [
      { name: "Alex Johnson", role: "CEO & Founder" },
      { name: "Sarah Chen", role: "CTO" },
      { name: "Michael Park", role: "Lead Developer" },
      { name: "Emily Davis", role: "Design Director" },
    ];
    for (let i = 0; i < defaultTeam.length; i++) {
      const m = defaultTeam[i];
      const [, c2] = PALETTES[i % PALETTES.length];
      const mediaId = await insertMedia(
        `team-${toSlug(m.name)}.svg`,
        createAvatarSvgBuffer(m.name, c2),
        m.name
      );
      await db.query(
        "INSERT INTO team_members (name, role, image_id, display_order, is_active) VALUES (?, ?, ?, ?, 1)",
        [m.name, m.role, mediaId, i + 1]
      );
    }
    console.log("[Seed] Seeded team_members");
  }
}
