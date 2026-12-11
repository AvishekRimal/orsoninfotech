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

function hashTitle(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

function createSvgArtworkBuffer(
  title: string,
  subtitle: string,
  accentA: string,
  accentB: string
): Buffer {
  const seed = hashTitle(`${title}-${subtitle}`);
  const variant = seed % 3;
  const uid = `g${seed}`;

  const motif =
    variant === 0
      ? // Modern analytics / dashboard UI cards
        `<g transform="translate(180 105)">
          <rect x="0" y="0" width="440" height="290" rx="22" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
          <circle cx="32" cy="28" r="5" fill="rgba(255,255,255,0.45)"/>
          <circle cx="50" cy="28" r="5" fill="rgba(255,255,255,0.30)"/>
          <circle cx="68" cy="28" r="5" fill="rgba(255,255,255,0.20)"/>
          <rect x="28" y="56" width="170" height="84" rx="14" fill="rgba(255,255,255,0.14)"/>
          <rect x="214" y="56" width="198" height="84" rx="14" fill="rgba(255,255,255,0.09)"/>
          <rect x="44" y="76" width="84" height="10" rx="5" fill="rgba(255,255,255,0.55)"/>
          <rect x="44" y="98" width="128" height="22" rx="6" fill="rgba(255,255,255,0.28)"/>
          <path d="M 232 118 Q 268 78, 304 102 T 392 78" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="4" stroke-linecap="round"/>
          <rect x="28" y="156" width="384" height="106" rx="14" fill="rgba(255,255,255,0.08)"/>
          <rect x="52" y="214" width="28" height="30" rx="6" fill="rgba(255,255,255,0.35)"/>
          <rect x="96" y="194" width="28" height="50" rx="6" fill="rgba(255,255,255,0.50)"/>
          <rect x="140" y="180" width="28" height="64" rx="6" fill="rgba(255,255,255,0.70)"/>
          <rect x="184" y="200" width="28" height="44" rx="6" fill="rgba(255,255,255,0.45)"/>
          <rect x="228" y="172" width="28" height="72" rx="6" fill="rgba(255,255,255,0.85)"/>
          <rect x="272" y="188" width="28" height="56" rx="6" fill="rgba(255,255,255,0.60)"/>
          <rect x="316" y="176" width="28" height="68" rx="6" fill="rgba(255,255,255,0.75)"/>
          <rect x="360" y="198" width="28" height="46" rx="6" fill="rgba(255,255,255,0.40)"/>
        </g>`
      : variant === 1
        ? // Clean code / architecture window + glowing network nodes
          `<g transform="translate(170 110)">
            <rect x="0" y="0" width="460" height="280" rx="22" fill="rgba(15,23,42,0.35)" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
            <rect x="28" y="28" width="110" height="12" rx="6" fill="rgba(255,255,255,0.55)"/>
            <rect x="28" y="64" width="210" height="12" rx="6" fill="rgba(255,255,255,0.30)"/>
            <rect x="52" y="92" width="260" height="12" rx="6" fill="rgba(96,165,250,0.75)"/>
            <rect x="52" y="120" width="180" height="12" rx="6" fill="rgba(255,255,255,0.35)"/>
            <rect x="28" y="148" width="290" height="12" rx="6" fill="rgba(56,189,248,0.65)"/>
            <rect x="52" y="176" width="150" height="12" rx="6" fill="rgba(255,255,255,0.28)"/>
            <rect x="28" y="212" width="130" height="36" rx="10" fill="rgba(255,255,255,0.18)"/>
            <circle cx="378" cy="116" r="46" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
            <path d="M 364 116 L 374 126 L 394 104" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="378" cy="212" r="24" fill="rgba(255,255,255,0.16)"/>
            <line x1="378" y1="162" x2="378" y2="188" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-dasharray="4 4"/>
          </g>`
        : // Orbiting AI / cloud nodes composition
          `<g transform="translate(400 250)">
            <circle cx="0" cy="0" r="138" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.5" stroke-dasharray="6 6"/>
            <circle cx="0" cy="0" r="94" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
            <circle cx="0" cy="0" r="52" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.42)" stroke-width="2"/>
            <polygon points="-14,-20 22,0 -14,20" fill="#ffffff" opacity="0.9"/>
            <circle cx="-118" cy="-68" r="18" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
            <circle cx="122" cy="-54" r="22" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
            <circle cx="-92" cy="102" r="16" fill="rgba(255,255,255,0.20)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
            <circle cx="106" cy="92" r="20" fill="rgba(255,255,255,0.24)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
            <line x1="-102" y1="-58" x2="-46" y2="-24" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
            <line x1="102" y1="-44" x2="48" y2="-18" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
            <line x1="-78" y1="88" x2="-38" y2="38" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
            <line x1="88" y1="76" x2="40" y2="34" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
          </g>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="${uid}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accentA}" />
      <stop offset="100%" stop-color="${accentB}" />
    </linearGradient>
    <radialGradient id="${uid}-glow" cx="72%" cy="22%" r="55%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </radialGradient>
    <pattern id="${uid}-grid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="500" fill="url(#${uid}-bg)"/>
  <rect width="800" height="500" fill="url(#${uid}-grid)"/>
  <rect width="800" height="500" fill="url(#${uid}-glow)"/>
  <circle cx="680" cy="95" r="170" fill="rgba(255,255,255,0.07)"/>
  <circle cx="110" cy="430" r="150" fill="rgba(255,255,255,0.06)"/>
  ${motif}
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

  // 8. Upgrade legacy text-clipped seeded SVG artwork (only untouched seed templates)
  const legacySvgs = await db.query<DbRow[]>(
    `SELECT id, original_name, alt_text
     FROM media_files
     WHERE mime_type = 'image/svg+xml'
       AND CAST(data AS CHAR) LIKE '%Enterprise Engineering &amp; Training%'`
  );
  if (legacySvgs.length > 0) {
    for (let i = 0; i < legacySvgs.length; i++) {
      const row = legacySvgs[i];
      const [c1, c2] = PALETTES[i % PALETTES.length];
      const title = String(row.alt_text || row.original_name || "Orson");
      const sub = String(row.original_name || "artwork");
      const upgraded = createSvgArtworkBuffer(title, sub, c1, c2);
      await db.query(
        "UPDATE media_files SET data = ?, size_bytes = ? WHERE id = ?",
        [upgraded, upgraded.length, row.id]
      );
    }
    console.log(`[Seed] Upgraded ${legacySvgs.length} legacy SVG graphics`);
  }
}
