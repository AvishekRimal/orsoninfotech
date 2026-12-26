import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import { Button } from "@/components/ui/button";
import { queryServiceBySlug } from "@/lib/server/queries";

export const dynamic = "force-dynamic";

const getService = cache(queryServiceBySlug);

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const data = await getService((await params).slug);
  if (!data) return { title: "Service Not Found | Orson InfoTech" };
  return {
    title: `${data.service.title} | Orson InfoTech`,
    description: data.service.description.slice(0, 160),
  };
}

export default async function ServicePage({ params }: PageProps) {
  const data = await getService((await params).slug);
  if (!data) notFound();
  const { service, others } = data;
  // Only paths on this site are followed from here.
  const next = /^\/(?!\/)/.test(service.link ?? "") ? service.link : "/projects";

  return (
    <div className="bg-background pt-16 lg:pt-[72px]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="font-medium text-foreground">{service.title}</span>
        </nav>

        <div className={`grid items-center gap-8 lg:gap-10 ${service.image_url ? "lg:grid-cols-[minmax(0,1fr)_44%]" : ""}`}>
          <div>
            <span className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary">
              <DynamicIcon name={service.icon_name} className="w-6 h-6 text-white" />
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl xl:text-5xl font-extrabold leading-[1.1] tracking-tight">
              <span className="gradient-text">{service.title}</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground whitespace-pre-line">
              {service.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="gradient" asChild>
                <Link href="/contact">
                  Talk to Us
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={next}>{next === "/projects" ? "See Our Work" : "Learn More"}</Link>
              </Button>
            </div>
          </div>
          {service.image_url && (
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-muted shadow-elevated">
              <Image src={service.image_url} alt={service.title} fill priority unoptimized sizes="(max-width: 1024px) 100vw, 44vw" className="object-cover" />
            </div>
          )}
        </div>

        {others.length > 0 && (
          <section className="mt-12 sm:mt-16">
            <h2 className="mb-5 text-lg sm:text-2xl font-extrabold tracking-tight text-foreground">Other services</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((item) => (
                <Link key={item.id} href={`/services/${item.slug}`} className="group rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-secondary/40">
                  <DynamicIcon name={item.icon_name} className="w-5 h-5 text-secondary" />
                  <h3 className="mt-3 text-sm font-bold text-foreground group-hover:text-secondary">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
