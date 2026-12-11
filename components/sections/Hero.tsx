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
  heroImage = "/banner.png",
}: {
  stats: HeroStat[];
  heroImage?: string;
}) {
  const displayStats = stats.length > 0 ? stats : FALLBACK_STATS;
  const resolvedHeroImage = heroImage || "/banner.png";

  return (
    <section className="relative bg-background text-foreground overflow-hidden pt-24 sm:pt-32 lg:pt-36 pb-12 sm:pb-16 lg:pb-20 font-sans transition-colors">
      {/* Background Blueprint Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.045)_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_35%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Radial Ambient Glows */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.4, 0.22] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 right-0 w-[420px] sm:w-[700px] h-[420px] sm:h-[700px] bg-gradient-to-br from-blue-500/20 via-sky-400/10 to-transparent rounded-full blur-[130px] pointer-events-none -z-10"
      />
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.12, 0.25, 0.12] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-10 left-0 w-[340px] sm:w-[480px] h-[340px] sm:h-[480px] bg-gradient-to-br from-blue-600/12 via-indigo-400/5 to-transparent rounded-full blur-[120px] pointer-events-none -z-10"
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT CONTENT */}
          <div className="lg:col-span-6 flex flex-col justify-center text-left space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/10 border border-secondary/25 w-fit"
            >
              <Sparkles className="w-3.5 h-3.5 text-secondary animate-pulse" />
              <span className="text-xs sm:text-sm font-semibold text-foreground tracking-wide">
                Transforming Ideas into Digital Reality
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.15] tracking-tight text-foreground"
            >
              We Build{" "}
              <span className="gradient-text">Software</span>
              <br />
              That Drives Success
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="text-sm sm:text-lg text-muted-foreground leading-relaxed max-w-[540px]"
            >
              From innovative startups to enterprise solutions, we craft cutting-edge web, mobile, AI, and cloud software that empowers businesses worldwide.
            </motion.p>

            {/* UNIFORM BUTTON GROUP */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.38 }}
              className="grid grid-cols-2 sm:flex sm:flex-row items-center gap-3 pt-1"
            >
              <Button variant="gradient" size="lg" className="w-full sm:w-auto group" asChild>
                <Link href="/contact">
                  <span>Start Project</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>

              <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
                <Link href="/projects">View Our Work</Link>
              </Button>
            </motion.div>
          </div>

          {/* RIGHT VISUAL */}
          <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="relative w-full max-w-xl lg:max-w-full flex items-center justify-center"
            >
              {/* Ambient Glow Behind Visual */}
              <div className="absolute -inset-6 bg-gradient-to-tr from-blue-500/25 via-sky-400/15 to-indigo-500/15 blur-3xl rounded-full pointer-events-none -z-10" />

              {/* Seamless Radial-Masked Container */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="relative w-full overflow-hidden rounded-3xl [mask-image:radial-gradient(ellipse_92%_88%_at_50%_50%,#000_60%,transparent_100%)]"
              >
                <Image
                  src={resolvedHeroImage}
                  alt="Modern software engineering visual showcase"
                  width={1200}
                  height={800}
                  priority
                  unoptimized
                  className="w-full h-auto max-h-[460px] object-cover scale-[1.02] select-none"
                />
                {/* Soft edge blend overlays into page background */}
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background/85 via-transparent to-background/25" />
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-background/55 via-transparent to-background/35" />
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* UNIQUE MOBILE BENTO KPI GRID */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="md:hidden mt-8 grid grid-cols-2 gap-3"
        >
          {displayStats.map((stat) => (
            <div
              key={stat.id}
              className="rounded-2xl bg-card border border-border p-4 shadow-soft flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-xl bg-secondary/12 border border-secondary/20 flex items-center justify-center">
                  <DynamicIcon name={stat.icon_name} className="w-4 h-4 text-secondary" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-secondary bg-secondary/10 px-2 py-0.5 rounded-full">
                  Live
                </span>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-foreground tracking-tight">
                  <CountUpNumber end={stat.value} suffix={stat.suffix} />
                </div>
                <p className="text-xs font-medium text-muted-foreground mt-0.5">
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* DESKTOP FLOATING STATISTICS BAR */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="hidden md:block relative mt-12 z-20 max-w-6xl mx-auto"
        >
          <div className="bg-card/90 backdrop-blur-xl border border-border shadow-card rounded-3xl p-6 sm:p-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
              {displayStats.map((stat) => (
                <div key={stat.id} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-secondary/12 border border-secondary/20 flex items-center justify-center shrink-0">
                    <DynamicIcon name={stat.icon_name} className="w-5 h-5 text-secondary" />
                  </div>
                  <div className="flex flex-col">
                    <div className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                      <CountUpNumber end={stat.value} suffix={stat.suffix} />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                      {stat.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
