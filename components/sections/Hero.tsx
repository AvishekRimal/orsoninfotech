"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Sparkles,
  Rocket,
  Users,
  Trophy,
  Star,
} from "lucide-react";
import CountUpNumber from "@/components/hero/CountUpNumber";

export default function Hero() {
  const stats = [
    {
      icon: <Rocket className="w-5 h-5 text-[#2563EB]" />,
      value: 150,
      suffix: "+",
      label: "Projects Delivered",
    },
    {
      icon: <Users className="w-5 h-5 text-[#2563EB]" />,
      value: 50,
      suffix: "+",
      label: "Happy Clients",
    },
    {
      icon: <Trophy className="w-5 h-5 text-[#2563EB]" />,
      value: 8,
      suffix: "+",
      label: "Years Experience",
    },
    {
      icon: <Star className="w-5 h-5 text-[#2563EB]" />,
      value: 98,
      suffix: "%",
      label: "Client Satisfaction",
    },
  ];

  return (
    <section className="relative bg-[#FFFFFF] text-[#0F2742] overflow-hidden pt-28 sm:pt-32 lg:pt-36 pb-16 lg:pb-20 font-sans">
      
      {/* ---------------------------------------------------- */}
      {/* BACKGROUND EFFECTS */}
      {/* ---------------------------------------------------- */}

      {/* 1. Subtle Technical Blueprint Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.035)_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_35%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* 2. Soft Blue Radial Glows Behind Image & Left Side */}
      <motion.div
        animate={{
          scale: [1, 1.12, 1],
          opacity: [0.25, 0.45, 0.25],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 right-0 w-[550px] sm:w-[750px] h-[550px] sm:h-[750px] bg-gradient-to-br from-[#3B82F6]/20 via-sky-400/10 to-transparent rounded-full blur-[140px] pointer-events-none -z-10"
      />

      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.12, 0.25, 0.12],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-10 left-0 w-[400px] sm:w-[500px] h-[400px] sm:h-[500px] bg-gradient-to-br from-blue-600/10 via-indigo-400/5 to-transparent rounded-full blur-[130px] pointer-events-none -z-10"
      />

      {/* 3. Subtle Animated Glowing Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        {[
          { top: "16%", left: "6%", size: "w-2 h-2", delay: 0 },
          { top: "28%", left: "42%", size: "w-1.5 h-1.5", delay: 1.8 },
          { top: "62%", left: "10%", size: "w-2 h-2", delay: 0.9 },
          { top: "70%", left: "80%", size: "w-2.5 h-2.5", delay: 2.5 },
          { top: "30%", left: "88%", size: "w-1.5 h-1.5", delay: 3.2 },
          { top: "80%", left: "36%", size: "w-2 h-2", delay: 1.4 },
        ].map((particle, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -18, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 6 + i,
              repeat: Infinity,
              ease: "easeInOut",
              delay: particle.delay,
            }}
            style={{ top: particle.top, left: particle.left }}
            className={`absolute ${particle.size} rounded-full bg-[#3B82F6] shadow-[0_0_10px_#3B82F6]`}
          />
        ))}
      </div>

      {/* Main Container */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* ---------------------------------------------------- */}
          {/* LEFT SIDE (Approx 5 columns) */}
          {/* ---------------------------------------------------- */}
          <div className="lg:col-span-6 flex flex-col justify-center text-left space-y-5">
            
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50/90 backdrop-blur-md border border-blue-200/70 shadow-xs w-fit hover:bg-blue-100/80 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#2563EB] animate-pulse" />
              <span className="text-xs sm:text-sm font-semibold text-[#0F2742] tracking-wide">
                ✨ Transforming Ideas into Digital Reality
              </span>
            </motion.div>

            {/* Main Heading - Decreased font size */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-extrabold leading-[1.15] tracking-tight text-[#0F2742]"
            >
              We Build{" "}
              <span className="bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#1D4ED8] bg-clip-text text-transparent">
                Software
              </span>
              <br />
              That Drives Success
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-[540px]"
            >
              From innovative startups to enterprise solutions, we craft cutting-edge web, mobile, AI, and cloud software that empowers businesses worldwide.
            </motion.p>

            {/* Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
            >
              <Link
                href="/contact"
                className="group relative inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[14px] bg-gradient-to-r from-[#2563EB] via-[#1D4ED8] to-[#0F2742] text-white text-base font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
              >
                <span>Start Your Project</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </Link>

              <Link
                href="/projects"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-[14px] bg-white border border-slate-200/90 text-[#0F2742] text-base font-semibold shadow-xs hover:bg-slate-50 hover:border-slate-300 hover:shadow-md transition-all duration-300"
              >
                View Our Work
              </Link>
            </motion.div>

          </div>

          {/* ---------------------------------------------------- */}
          {/* RIGHT SIDE - Static image without up/down bobbing */}
          {/* ---------------------------------------------------- */}
          <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end mt-6 lg:mt-0">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: 0.8,
                delay: 0.3,
              }}
              className="relative w-full max-w-xl lg:max-w-full flex items-center justify-center"
            >
              {/* Soft Blue Atmospheric Glow behind Laptop */}
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 via-sky-400/10 to-transparent blur-[80px] rounded-full pointer-events-none -z-10" />

              {/* Laptop Graphic */}
              <div className="relative w-full overflow-hidden rounded-xl">
                <Image
                  src="/banner.png"
                  alt="Modern software development dashboard displayed on a laptop"
                  width={1200}
                  height={800}
                  priority
                  unoptimized
                  className="w-full h-auto object-contain drop-shadow-[0_20px_40px_rgba(37,99,235,0.18)]"
                />
              </div>
            </motion.div>
          </div>

        </div>

        {/* ---------------------------------------------------- */}
        {/* STATISTICS CARD */}
        {/* ---------------------------------------------------- */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="relative mt-12 z-20 max-w-6xl mx-auto"
        >
          <div className="bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-[0_15px_35px_-10px_rgba(15,39,66,0.08)] rounded-[24px] p-6 sm:p-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8 divide-y sm:divide-y-0 divide-slate-100">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`flex items-center gap-4 ${index > 0 ? "pt-4 sm:pt-0" : ""}`}
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                    {stat.icon}
                  </div>
                  <div className="flex flex-col">
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#0F2742] tracking-tight">
                      <CountUpNumber end={stat.value} suffix={stat.suffix} />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-slate-500">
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