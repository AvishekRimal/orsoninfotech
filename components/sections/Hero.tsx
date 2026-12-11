"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import CountUpNumber from "@/components/hero/CountUpNumber";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import type { HeroStat } from "@/lib/types";

const FALLBACK_STATS: HeroStat[] = [
  { id: 1, icon_name: "Rocket", value: 150, suffix: "+", label: "Projects Delivered", display_order: 1, is_active: true },
  { id: 2, icon_name: "Users", value: 50, suffix: "+", label: "Happy Clients", display_order: 2, is_active: true },
  { id: 3, icon_name: "Trophy", value: 8, suffix: "+", label: "Years Experience", display_order: 3, is_active: true },
  { id: 4, icon_name: "Star", value: 98, suffix: "%", label: "Client Satisfaction", display_order: 4, is_active: true },
];

export default function Hero({
  stats,
  heroImage = null,
}: {
  stats: HeroStat[];
  heroImage?: string | null;
}) {
  const displayStats = stats.length > 0 ? stats : FALLBACK_STATS;
  const activeBannerImage = heroImage?.trim() ? heroImage.trim() : null;
  const hasImage = Boolean(activeBannerImage);

  return (
    <section className="relative min-h-screen flex flex-col justify-between bg-background text-foreground overflow-hidden pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-12 font-sans transition-colors">
      {/* ATMOSPHERIC BACKGROUND */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.05)_1px,transparent_1px)] bg-[size:2.75rem_2.75rem] [mask-image:radial-gradient(ellipse_85%_70%_at_50%_42%,#000_60%,transparent_100%)]" />

        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.34, 0.2] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-24 right-1/6 w-[460px] sm:w-[720px] h-[420px] sm:h-[540px] bg-gradient-to-br from-blue-500/20 via-sky-400/12 to-transparent rounded-full blur-[130px]"
        />
        <motion.div
          animate={{ scale: [1, 1.14, 1], opacity: [0.14, 0.26, 0.14] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-1/3 -left-24 w-[360px] sm:w-[500px] h-[360px] sm:h-[500px] bg-gradient-to-tr from-indigo-500/18 via-blue-600/10 to-transparent rounded-full blur-[125px]"
        />
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.12, 0.24, 0.12] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute bottom-0 right-10 w-[340px] sm:w-[460px] h-[340px] sm:h-[460px] bg-gradient-to-tl from-sky-400/16 via-blue-500/8 to-transparent rounded-full blur-[120px]"
        />
      </div>

      {/* MAIN HERO CONTENT: LEFT TEXT | RIGHT IMAGE (WHEN UPLOADED) */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10 flex-1 flex flex-col justify-center">
        <div
          className={
            hasImage
              ? "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center py-2 sm:py-4"
              : "max-w-4xl mx-auto py-4 sm:py-8"
          }
        >
          {/* LEFT: HERO TEXT (CENTERED WHEN NO IMAGE IS SET) */}
          <div
            className={
              hasImage
                ? "lg:col-span-6 flex flex-col justify-center text-left items-start space-y-5 sm:space-y-6"
                : "flex flex-col justify-center text-center items-center space-y-5 sm:space-y-6"
            }
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card/85 backdrop-blur-md border border-secondary/25 shadow-soft"
            >
              <Sparkles className="w-3.5 h-3.5 text-secondary" />
              <span className="text-xs sm:text-sm font-semibold text-foreground tracking-wide">
                Transforming Ideas into Digital Reality
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14 }}
              className={`font-extrabold tracking-tight text-foreground ${
                hasImage
                  ? "text-3xl sm:text-5xl lg:text-[3.4rem] xl:text-[3.8rem] leading-[1.1]"
                  : "text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] leading-[1.08]"
              }`}
            >
              We Build{" "}
              <span className="gradient-text relative inline-block">
                Software
                <span className="absolute -bottom-1 left-0 right-0 h-1 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 opacity-60" />
              </span>
              <br />
              That Drives Success
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22 }}
              className={`text-sm sm:text-base lg:text-lg text-muted-foreground leading-relaxed ${
                hasImage ? "max-w-xl" : "max-w-2xl mx-auto"
              }`}
            >
              From innovative startups to enterprise solutions, we craft cutting-edge web, mobile, AI, and cloud software that empowers businesses worldwide.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className={
                hasImage
                  ? "grid grid-cols-2 sm:flex sm:flex-row items-center gap-3.5 pt-1 w-full sm:w-auto"
                  : "flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 w-full sm:w-auto"
              }
            >
              <Button
                variant="gradient"
                size="lg"
                className="w-full sm:w-auto sm:min-w-[168px] group shadow-elevated"
                asChild
              >
                <Link href="/contact">
                  <span>Start Project</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto sm:min-w-[168px] bg-card/80 backdrop-blur-md hover:bg-card border-border/80"
                asChild
              >
                <Link href="/projects">View Our Work</Link>
              </Button>
            </motion.div>
          </div>

          {/* RIGHT: ADMIN IMAGE SHOWCASE (HIDDEN WHEN NO IMAGE IS UPLOADED) */}
          {activeBannerImage && (
            <motion.div
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="lg:col-span-6 relative flex items-center justify-center lg:justify-end"
            >
              {/* Soft Ambient Aura */}
              <div className="absolute -inset-6 bg-gradient-to-tr from-blue-600/22 via-sky-400/18 to-indigo-500/22 rounded-[2.5rem] blur-3xl opacity-85 pointer-events-none" />

              {/* Architectural Precision Frame */}
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="relative w-full max-w-xl lg:max-w-none p-[1px] rounded-3xl bg-gradient-to-br from-secondary/45 via-border to-secondary/15 shadow-elevated"
              >
                {/* Subtle Corner Glow Accents */}
                <div className="absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-secondary/70 to-transparent pointer-events-none" />

                <div className="relative w-full aspect-[4/3] lg:aspect-[16/12] rounded-[calc(1.5rem-1px)] overflow-hidden bg-card/70 backdrop-blur-md">
                  <Image
                    src={activeBannerImage}
                    alt="Orson InfoTech featured hero banner"
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center hover:scale-[1.03] transition-transform duration-700 select-none"
                  />
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background/30 via-transparent to-transparent" />
                  <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/15 rounded-[calc(1.5rem-1px)]" />
                </div>
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>

      {/* FLOATING KPI DOCK */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl relative z-10 mt-8 sm:mt-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.38 }}
          className="relative rounded-3xl bg-card/85 backdrop-blur-xl border border-border/80 shadow-elevated p-3 sm:p-4"
        >
          <div className="absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-secondary/60 to-transparent pointer-events-none" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {displayStats.map((stat) => (
              <div
                key={stat.id}
                className="group relative rounded-2xl bg-background/75 backdrop-blur-md border border-border/60 hover:border-secondary/40 p-4 sm:p-5 flex items-center gap-3.5 sm:gap-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-secondary/12 border border-secondary/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <DynamicIcon name={stat.icon_name} className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-foreground tracking-tight leading-none">
                    <CountUpNumber end={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-[11px] sm:text-xs font-medium text-muted-foreground mt-1 truncate">
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
