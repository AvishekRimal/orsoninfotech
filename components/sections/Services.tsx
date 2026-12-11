"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import type { ServiceItem } from "@/lib/types";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const Services = ({ services }: { services: ServiceItem[] }) => {
  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <motion.span
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Our Services
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold mt-2 mb-3 text-foreground"
          >
            Solutions That Drive Growth
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-sm sm:text-base text-muted-foreground leading-relaxed"
          >
            We offer comprehensive software engineering and professional training programs tailored to your needs.
          </motion.p>
        </div>

        {/* UNIQUE MOBILE HORIZONTAL SNAP CAROUSEL */}
        <div className="md:hidden">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              {services.length} Core Capabilities
            </span>
            <span className="text-[11px] font-semibold text-secondary inline-flex items-center gap-1">
              Swipe to explore <ArrowRight className="w-3 h-3" />
            </span>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 no-scrollbar -mx-4 px-4">
            {services.map((service) => (
              <div
                key={service.id}
                className="w-[82vw] max-w-[320px] shrink-0 snap-center bg-card rounded-2xl p-5 border border-border shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center shadow-sm">
                      <DynamicIcon
                        name={service.icon_name}
                        className="w-5 h-5 text-white"
                      />
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-secondary/10 text-secondary">
                      Service
                    </span>
                  </div>

                  <h3 className="text-lg font-bold mb-2 text-foreground">
                    {service.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                    {service.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-border/60">
                  <Button variant="soft" size="sm" className="w-full" asChild>
                    <Link href={service.link || "/projects"}>
                      Learn More
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* DESKTOP GRID */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {services.map((service) => (
            <motion.div
              key={service.id}
              variants={itemVariants}
              whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
              className="group relative bg-card rounded-2xl p-7 border border-border hover:border-secondary/40 hover:shadow-elevated transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-5 group-hover:scale-105 transition-transform duration-300 shadow-sm">
                  <DynamicIcon
                    name={service.icon_name}
                    className="w-6 h-6 text-white"
                  />
                </div>

                <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-secondary transition-colors">
                  <Link href={service.link || "/projects"}>{service.title}</Link>
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="pt-5 mt-3">
                <Button variant="soft" size="sm" asChild>
                  <Link href={service.link || "/projects"}>
                    Learn More
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
              </div>

              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Services;
