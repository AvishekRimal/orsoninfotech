"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import CountUpNumber from "@/components/hero/CountUpNumber";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import type { HeroStat } from "@/lib/types";

export default function Hero({
  stats,
  heroImage = null,
  heroDarkImage = null,
}: {
  stats: HeroStat[];
  heroImage?: string | null;
  heroDarkImage?: string | null;
}) {
  const uploaded = heroImage?.trim() || null;
  const uploadedDark = heroDarkImage?.trim() || null;
  // With no dark upload, a light upload serves both themes, slightly dimmed.
  // With nothing uploaded, each theme has its own default artwork.
  const darkImage = uploadedDark ?? (uploaded ? null : "/banner-dark.png");
  const bannerImages = [
    {
      src: uploaded ?? "/banner.png",
      theme: darkImage ? "dark:hidden" : "",
    },
    ...(darkImage ? [{ src: darkImage, theme: "hidden dark:block" }] : []),
  ];

  return (
    <section className="relative flex flex-col bg-background text-foreground overflow-hidden pt-16 lg:pt-[72px] pb-10 sm:pb-12 font-sans transition-colors">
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

      {/* BANNER: THE IMAGE IS THE BACKGROUND, THE TEXT SITS OVER IT */}
      <div className="relative flex flex-col justify-center lg:min-h-[540px]">
        {/* Small screens: the whole image, edge to edge, above the text.
            Large screens: the default artwork sits on the right and fades out
            towards the text. An upload spans the banner and stays faintly
            visible behind it. */}
        {bannerImages.map(({ src, theme }) => {
          const isUpload = src.startsWith("/api/media/");
          const isDarkVariant = theme.startsWith("hidden");
          return (
            <motion.div
              key={theme}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.16 }}
              className={`relative w-full aspect-[3/2] pointer-events-none select-none lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto ${
                isUpload
                  ? "lg:left-0 lg:[mask-image:linear-gradient(to_right,rgba(0,0,0,0.13)_44%,#000_66%)] lg:dark:[mask-image:linear-gradient(to_right,rgba(0,0,0,0.18)_44%,#000_70%)]"
                  : "lg:w-[62%] lg:[mask-image:linear-gradient(to_right,transparent_4%,#000_42%)]"
              } ${isDarkVariant ? "dark:mix-blend-screen" : "mix-blend-multiply dark:mix-blend-normal"} ${theme}`}
            >
              <div className="absolute inset-0 lg:[mask-image:linear-gradient(to_bottom,#000_88%,transparent)]">
                <Image
                  src={src}
                  alt="Orson InfoTech software, web, mobile and cloud solutions"
                  fill
                  fetchPriority="high"
                  unoptimized={isUpload}
                  sizes={isUpload ? "100vw" : "(max-width: 1024px) 100vw, 62vw"}
                  className={`object-contain object-center lg:object-cover ${
                    isUpload ? "lg:object-[85%_center]" : "lg:object-right"
                  } ${darkImage ? "" : "dark:brightness-90 lg:dark:brightness-[0.72]"}`}
                />
              </div>
            </motion.div>
          );
        })}

        {/* An upload may carry its own lettering. Blur and wash it out behind
            the text so only its colours and shapes come through. */}
        {(uploaded || uploadedDark) && (
          <div
            aria-hidden
            className="hidden lg:block absolute inset-y-0 left-0 w-[58%] pointer-events-none bg-background/60 backdrop-blur-[10px] [mask-image:linear-gradient(to_right,#000_72%,transparent),linear-gradient(to_bottom,#000_85%,transparent)] [mask-composite:intersect]"
          />
        )}

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col justify-center text-left items-start space-y-5 sm:space-y-6 pt-6 pb-2 lg:py-8 lg:max-w-[48%]">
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
              className="font-extrabold tracking-tight text-foreground text-3xl sm:text-5xl lg:text-[3.4rem] xl:text-[3.8rem] leading-[1.1]"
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
              className={`text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl ${
                uploaded || uploadedDark
                  ? "font-medium text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              From innovative startups to enterprise solutions, we craft cutting-edge web, mobile, AI, and cloud software that empowers businesses worldwide.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="grid grid-cols-2 sm:flex sm:flex-row items-center gap-3.5 pt-1 w-full sm:w-auto"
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

        </div>
      </div>

      {/* FLOATING KPI DOCK */}
      {stats.length > 0 && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mt-6 sm:mt-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.38 }}
            className="relative rounded-3xl bg-card/85 backdrop-blur-xl border border-border/80 shadow-elevated p-3 sm:p-4"
          >
            <div className="absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-secondary/60 to-transparent pointer-events-none" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {stats.map((stat) => (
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
      )}
    </section>
  );
}
