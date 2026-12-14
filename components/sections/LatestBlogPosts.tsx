"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BlogPostItem } from "@/lib/types";

export default function LatestBlogPosts({
  posts,
  totalCount,
}: {
  posts: BlogPostItem[];
  totalCount?: number;
}) {
  const remainingCount = Math.max(
    0,
    (totalCount ?? posts.length) - posts.length
  );
  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-background relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-secondary/10 text-secondary uppercase tracking-wider mb-2.5"
            >
              <Sparkles className="w-3 h-3" />
              Latest Insights
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground tracking-tight"
            >
              From Our <span className="gradient-text">Blog</span>
            </motion.h2>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Button variant="outline" size="sm" className="group" asChild>
              <Link href="/blog">
                Explore All Articles{remainingCount > 0 ? ` (${remainingCount} more)` : ""}
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* UNIQUE MOBILE EDITORIAL LIST VIEW */}
        <div className="md:hidden space-y-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="flex items-stretch gap-3.5 p-3 rounded-2xl bg-card border border-border shadow-xs hover:border-secondary/40 transition-all"
            >
              <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-muted shrink-0">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  unoptimized
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div>
                  {post.category && (
                    <span className="inline-block text-[10px] font-bold text-secondary uppercase tracking-wider mb-1">
                      {post.category}
                    </span>
                  )}
                  <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-2">
                    {post.title}
                  </h3>
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-2">
                  <span>{post.readTime}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-secondary">
                    Read <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* DESKTOP GRID */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {posts.map((post, index) => (
            <motion.article
              key={post.slug}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ y: -5, scale: 1.01 }}
              className="group bg-card rounded-2xl overflow-hidden border border-border hover:border-secondary/40 hover:shadow-elevated transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-muted">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    unoptimized
                    sizes="(max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {post.category && (
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-card/90 backdrop-blur-md text-foreground shadow-sm border border-border/60">
                        {post.category}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2.5 text-xs text-muted-foreground mb-2.5">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {post.date}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-foreground leading-snug group-hover:text-secondary transition-colors mb-2">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>

                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-5 pt-3 border-t border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Image
                    src={post.author.avatar}
                    alt={post.author.name}
                    width={26}
                    height={26}
                    unoptimized
                    className="rounded-full object-cover border border-border"
                  />
                  <span className="text-xs font-medium text-foreground">
                    {post.author.name}
                  </span>
                </div>

                <Button variant="soft" size="sm" asChild>
                  <Link href={`/blog/${post.slug}`}>
                    Read
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
