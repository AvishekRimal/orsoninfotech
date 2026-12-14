"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Info, Briefcase, GraduationCap, BookOpen, MessageSquare } from "lucide-react";

const dockItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "About", href: "/about", icon: Info },
  { label: "Projects", href: "/projects", icon: Briefcase },
  { label: "Training", href: "/training", icon: GraduationCap },
  { label: "Blog", href: "/blog", icon: BookOpen },
  { label: "Contact", href: "/contact", icon: MessageSquare },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="md:hidden fixed bottom-3 left-3 right-3 z-40 pointer-events-none">
      <nav
        aria-label="Mobile quick navigation"
        className="pointer-events-auto mx-auto max-w-md rounded-2xl border border-border/80 bg-card/90 backdrop-blur-xl shadow-elevated px-1.5 py-1.5 flex items-center justify-between"
      >
        {dockItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1.5 px-0.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-soft"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-semibold leading-none">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
