"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  BarChart3,
  Briefcase,
  FileText,
  GraduationCap,
  Inbox,
  Layers,
  Loader2,
  LogOut,
  ExternalLink,
  RefreshCw,
  X,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { StatsManager } from "@/components/admin/StatsManager";
import { ServicesManager } from "@/components/admin/ServicesManager";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { CoursesManager } from "@/components/admin/CoursesManager";
import { BlogsManager } from "@/components/admin/BlogsManager";
import { InboxTeamManager } from "@/components/admin/InboxTeamManager";
import { SeoManager } from "@/components/admin/SeoManager";
import { apiFetch } from "@/lib/api";
import type {
  BlogPostItem,
  ContactMessageItem,
  CourseInquiryItem,
  CourseItem,
  HeroStat,
  ProjectItem,
  ServiceItem,
  TeamMemberItem,
} from "@/lib/types";

type TabId = "stats" | "services" | "projects" | "courses" | "blogs" | "inbox" | "seo";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [adminName, setAdminName] = useState("Admin");
  const [activeTab, setActiveTab] = useState<TabId>("stats");
  const [loadingData, setLoadingData] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [heroImageId, setHeroImageId] = useState<number | null>(null);
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null);
  const [heroDarkImageId, setHeroDarkImageId] = useState<number | null>(null);
  const [heroDarkImageUrl, setHeroDarkImageUrl] = useState<string | null>(null);
  const [stats, setStats] = useState<HeroStat[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [blogs, setBlogs] = useState<BlogPostItem[]>([]);
  const [team, setTeam] = useState<TeamMemberItem[]>([]);
  const [inquiries, setInquiries] = useState<CourseInquiryItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [
        statsRes,
        svcRes,
        projRes,
        courseRes,
        blogRes,
        teamRes,
        inqRes,
        msgRes,
        heroRes,
      ] = await Promise.all([
        apiFetch<{ stats: HeroStat[] }>("/api/stats?all=true", {
          credentials: "include",
        }),
        apiFetch<{ services: ServiceItem[] }>("/api/services?all=true", {
          credentials: "include",
        }),
        apiFetch<{ projects: ProjectItem[] }>("/api/projects?all=true", {
          credentials: "include",
        }),
        apiFetch<{ courses: CourseItem[] }>("/api/courses?all=true", {
          credentials: "include",
        }),
        apiFetch<{ posts: BlogPostItem[] }>("/api/blogs?all=true", {
          credentials: "include",
        }),
        apiFetch<{ team: TeamMemberItem[] }>("/api/team?all=true", {
          credentials: "include",
        }),
        apiFetch<{ inquiries: CourseInquiryItem[] }>("/api/course-inquiries", {
          credentials: "include",
        }),
        apiFetch<{ messages: ContactMessageItem[] }>("/api/contact", {
          credentials: "include",
        }),
        apiFetch<{
          hero_image_id: number | null;
          hero_image_url: string | null;
          hero_dark_image_id: number | null;
          hero_dark_image_url: string | null;
        }>(
          "/api/settings/hero",
          { credentials: "include" }
        ),
      ]);

      setStats(statsRes.stats);
      setServices(svcRes.services);
      setProjects(projRes.projects);
      setCourses(courseRes.courses);
      setBlogs(blogRes.posts);
      setTeam(teamRes.team);
      setInquiries(inqRes.inquiries);
      setMessages(msgRes.messages);
      setHeroImageId(heroRes.hero_image_id);
      setHeroImageUrl(heroRes.hero_image_url);
      setHeroDarkImageId(heroRes.hero_dark_image_id);
      setHeroDarkImageUrl(heroRes.hero_dark_image_url);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await apiFetch<{ user: { name: string } }>("/api/auth/me", {
          credentials: "include",
        });
        setAdminName(res.user.name);
        setAuthChecking(false);
        await loadAllData();
      } catch {
        router.replace("/admin/login");
      }
    };
    checkSession();
  }, [router, loadAllData]);

  useEffect(() => {
    if (!showLogoutConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loggingOut) {
        setShowLogoutConfirm(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showLogoutConfirm, loggingOut]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await apiFetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      setShowLogoutConfirm(false);
      router.replace("/admin/login");
    } finally {
      setLoggingOut(false);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm font-medium text-muted-foreground">
          Verifying admin session...
        </p>
      </div>
    );
  }

  const tabs: { id: TabId; label: string; icon: React.ElementType; count?: number }[] = [
    { id: "stats", label: "Hero Stats", icon: BarChart3, count: stats.length },
    { id: "services", label: "Services", icon: Layers, count: services.length },
    { id: "projects", label: "Projects", icon: Briefcase, count: projects.length },
    { id: "courses", label: "Training", icon: GraduationCap, count: courses.length },
    { id: "blogs", label: "Blogs", icon: FileText, count: blogs.length },
    {
      id: "inbox",
      label: "Team & Inbox",
      icon: Inbox,
      count: inquiries.length + messages.length,
    },
    { id: "seo", label: "SEO", icon: Search },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Orson InfoTech"
              width={32}
              height={32}
              className="rounded-full object-contain"
            />
            <div>
              <h1 className="text-sm sm:text-base font-extrabold leading-none">
                Orson CMS
              </h1>
              <p className="text-[11px] text-muted-foreground">
                Signed in as {adminName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadAllData}
              disabled={loadingData}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/" target="_blank">
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">View Site</span>
              </Link>
            </Button>
            <ThemeToggle />
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setShowLogoutConfirm(true)}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Tab Bar (Horizontal scroll on mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6 border-b border-border">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <Button
                key={tab.id}
                type="button"
                size="sm"
                variant={active ? "gradient" : "outline"}
                onClick={() => setActiveTab(tab.id)}
                className="shrink-0"
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </Button>
            );
          })}
        </div>

        {/* Tab Views */}
        {activeTab === "stats" && (
          <StatsManager
            stats={stats}
            heroImageId={heroImageId}
            heroImageUrl={heroImageUrl}
            heroDarkImageId={heroDarkImageId}
            heroDarkImageUrl={heroDarkImageUrl}
            onRefresh={loadAllData}
          />
        )}
        {activeTab === "services" && (
          <ServicesManager services={services} onRefresh={loadAllData} />
        )}
        {activeTab === "projects" && (
          <ProjectsManager projects={projects} onRefresh={loadAllData} />
        )}
        {activeTab === "courses" && (
          <CoursesManager courses={courses} onRefresh={loadAllData} />
        )}
        {activeTab === "blogs" && (
          <BlogsManager posts={blogs} onRefresh={loadAllData} />
        )}
        {activeTab === "seo" && <SeoManager />}
        {activeTab === "inbox" && (
          <InboxTeamManager
            team={team}
            inquiries={inquiries}
            messages={messages}
            onRefresh={loadAllData}
          />
        )}
      </div>

      {showLogoutConfirm && (
        <div
          onClick={() => !loggingOut && setShowLogoutConfirm(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm bg-card rounded-2xl border border-border p-6 shadow-elevated"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={loggingOut}
              onClick={() => setShowLogoutConfirm(false)}
              className="absolute top-3 right-3"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </Button>

            <div className="w-10 h-10 rounded-xl bg-destructive/12 text-destructive flex items-center justify-center mb-3">
              <LogOut className="w-5 h-5" />
            </div>

            <h2
              id="logout-dialog-title"
              className="text-lg font-bold text-foreground mb-1"
            >
              Confirm Logout
            </h2>
            <p className="text-xs text-muted-foreground mb-5 leading-relaxed">
              Are you sure you want to logout from Orson CMS?
            </p>

            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loggingOut}
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                loading={loggingOut}
                onClick={handleLogout}
              >
                {loggingOut ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LogOut className="w-3.5 h-3.5" />
                )}
                {loggingOut ? "Logging out..." : "Yes, Logout"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
