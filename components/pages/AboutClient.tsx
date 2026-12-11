"use client";

import { motion } from "framer-motion";
import { Users, Target, Lightbulb, Award, Sparkles } from "lucide-react";
import Image from "next/image";
import CTA from "@/components/sections/CTA";
import type { TeamMemberItem } from "@/lib/types";

const values = [
  {
    icon: Lightbulb,
    title: "Innovation",
    description:
      "We embrace new technologies and creative solutions to solve complex problems.",
  },
  {
    icon: Users,
    title: "Collaboration",
    description:
      "Working closely with clients to understand their needs and deliver exceptional results.",
  },
  {
    icon: Target,
    title: "Excellence",
    description:
      "Committed to delivering the highest quality in every project we undertake.",
  },
  {
    icon: Award,
    title: "Integrity",
    description:
      "Honest communication and transparent processes are at the core of everything we do.",
  },
];

export default function AboutClient({ team }: { team: TeamMemberItem[] }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="pt-24 sm:pt-28">
        {/* Hero */}
        <section className="pt-2 pb-8 sm:pb-10">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="max-w-2xl mx-auto text-center">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-secondary/10 text-secondary uppercase tracking-wider mb-2.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                About Us
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-2.5 text-foreground leading-tight"
              >
                Building the Future of{" "}
                <span className="gradient-text">Digital Innovation</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed max-w-xl mx-auto"
              >
                Founded in 2016, Orson InfoTech has been at the forefront of software development,
                helping businesses transform their ideas into powerful, scalable digital solutions.
              </motion.p>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-10 sm:py-12 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="text-center max-w-xl mx-auto mb-7 sm:mb-9">
              <motion.h2
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground"
              >
                Our Core Values
              </motion.h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {values.map((value, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-20px" }}
                  transition={{ delay: index * 0.06 }}
                  whileHover={{ y: -4 }}
                  className="bg-card rounded-xl p-5 border border-border text-center hover:shadow-elevated hover:border-secondary/40 transition-all duration-300 flex flex-col items-center"
                >
                  <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center mb-3 shadow-sm">
                    <value.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-base font-bold mb-1.5 text-foreground">
                    {value.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {value.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-10 sm:py-14">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="text-center max-w-xl mx-auto mb-7 sm:mb-9">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-xs font-semibold text-secondary uppercase tracking-wider"
              >
                Our Team
              </motion.span>
              <motion.h2
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.08 }}
                className="text-xl sm:text-2xl md:text-3xl font-bold mt-1.5 text-foreground"
              >
                Meet the Experts
              </motion.h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {team.map((member, index) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -5 }}
                  className="group text-center bg-card p-4 rounded-2xl border border-border/80 hover:border-secondary/40 hover:shadow-card transition-all"
                >
                  <div className="relative rounded-xl overflow-hidden mb-3 aspect-square bg-muted">
                    <Image
                      src={member.image}
                      alt={member.name}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-foreground">
                    {member.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {member.role}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <CTA />
      </div>
    </div>
  );
}
