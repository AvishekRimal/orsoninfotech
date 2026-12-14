"use client";

import {
  Brain,
  Cloud,
  Code,
  Cpu,
  Database,
  Globe,
  GraduationCap,
  Layers,
  Lock,
  Rocket,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Rocket,
  Users,
  Trophy,
  Star,
  Code,
  Smartphone,
  Cloud,
  Brain,
  GraduationCap,
  Shield,
  Globe,
  Cpu,
  Database,
  Layers,
  Lock,
  Server,
  Sparkles,
  TrendingUp,
  Zap,
};

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_MAP);

export function DynamicIcon({
  name,
  className = "w-5 h-5",
}: {
  name?: string | null;
  className?: string;
}) {
  const IconComponent = (name && ICON_MAP[name]) || Sparkles;
  return <IconComponent className={className} />;
}
