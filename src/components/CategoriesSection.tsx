"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  RefreshCw,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  getCategoryHref,
  getCategoryMeta,
  PACKAGES_CATEGORY,
  PACKAGE_CATEGORY_SLUG,
} from "@/data/categories";
import { CONTACT } from "@/data/site";
import { formatSoles } from "@/lib/format";
import { getPublicPackages, getPublicServices } from "@/services/wellnessService";
import type { PublicPackage, PublicService } from "@/types/wellness";

interface CategoryEntry {
  slug: string;
  label: string;
  description: string;
  icon: LucideIcon;
  count: number;
  fromPrice: number | null;
  kind: "services" | "packages";
}

function buildCategoryEntries(
  services: PublicService[],
  packages: PublicPackage[],
): CategoryEntry[] {
  const groups = new Map<
    string,
    { label: string; services: PublicService[] }
  >();

  for (const service of services) {
    const slug = service.category || "bienestar";
    const current = groups.get(slug);
    if (current) {
      current.services.push(service);
    } else {
      groups.set(slug, {
        label: service.category_display || service.category || "Bienestar",
        services: [service],
      });
    }
  }

  const entries: CategoryEntry[] = Array.from(groups, ([slug, group]) => {
    const meta = getCategoryMeta(slug, group.label);
    const prices = group.services
      .map((service) => Number(service.price))
      .filter((price) => Number.isFinite(price) && price > 0);
    return {
      slug,
      label: group.label || meta.label,
      description: meta.description,
      icon: meta.icon,
      count: group.services.length,
      fromPrice: prices.length > 0 ? Math.min(...prices) : null,
      kind: "services",
    };
  });

  entries.sort((a, b) => {
    const orderA = getCategoryMeta(a.slug, a.label).order;
    const orderB = getCategoryMeta(b.slug, b.label).order;
    if (orderA !== orderB) return orderA - orderB;
    return a.label.localeCompare(b.label, "es");
  });

  if (packages.length > 0) {
    const prices = packages
      .map((entry) => Number(entry.price))
      .filter((price) => Number.isFinite(price) && price > 0);
    entries.push({
      slug: PACKAGE_CATEGORY_SLUG,
      label: PACKAGES_CATEGORY.label,
      description: PACKAGES_CATEGORY.description,
      icon: PACKAGES_CATEGORY.icon,
      count: packages.length,
      fromPrice: prices.length > 0 ? Math.min(...prices) : null,
      kind: "packages",
    });
  }

  return entries;
}

function CategoriesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((key) => (
        <div
          key={key}
          className="animate-pulse rounded-3xl border border-sand bg-white/70 p-7"
        >
          <div className="h-14 w-14 rounded-2xl bg-sand" />
          <div className="mt-5 h-5 w-2/3 rounded bg-sand" />
          <div className="mt-3 h-3 rounded bg-sand" />
          <div className="mt-2 h-3 w-5/6 rounded bg-sand" />
          <div className="mt-6 h-4 w-1/2 rounded bg-sand" />
        </div>
      ))}
    </div>
  );
}

export default function CategoriesSection() {
  const [services, setServices] = useState<PublicService[] | null>(null);
  const [packages, setPackages] = useState<PublicPackage[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setServices(null);
      setPackages(null);
      const [serviceList, packageList] = await Promise.all([
        getPublicServices(),
        getPublicPackages(),
      ]);
      setServices(serviceList);
      setPackages(packageList);
    } catch {
      setError(
        "No pudimos cargar las categorías en este momento. Reintenta en unos segundos.",
      );
      setServices([]);
      setPackages([]);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch inicial
    void load();
  }, [load]);

  const entries = useMemo(() => {
    if (!services || !packages) return [];
    return buildCategoryEntries(services, packages);
  }, [services, packages]);

  const loading = services === null || packages === null;

  return (
    <section id="servicios" className="relative overflow-hidden py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-24 h-80 w-80 rounded-full bg-rose-soft/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-sand/80 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Nuestros servicios"
          title="Elige cómo quieres cuidarte"
          description="Explora nuestras líneas de cuidado. Cada categoría reúne tratamientos pensados para acompañar tu cuerpo, tu energía y tu bienestar en cada etapa."
        />

        <div className="mt-12">
          {loading && !error ? <CategoriesSkeleton /> : null}

          {error ? (
            <div className="mx-auto max-w-md rounded-3xl border border-sand bg-white p-8 text-center shadow-sm">
              <p className="text-sm text-warm-gray">{error}</p>
              <button
                type="button"
                onClick={() => void load()}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Reintentar
              </button>
            </div>
          ) : null}

          {!loading && !error && entries.length === 0 ? (
            <p className="text-center text-sm text-warm-gray">
              Aún no publicamos servicios. Vuelve pronto.
            </p>
          ) : null}

          {!loading && entries.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((entry, index) => {
                const Icon = entry.icon;
                const isPackages = entry.kind === "packages";
                return (
                  <Reveal key={entry.slug} delay={index * 70} className="h-full">
                    <Link
                      href={getCategoryHref(entry.slug)}
                      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#c98a8a]/10 ${
                        isPackages
                          ? "border-rose/40 bg-gradient-to-br from-rose-soft/90 via-white to-sand text-cocoa"
                          : "border-sand bg-white"
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-rose-soft/70 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                      />

                      <div className="relative flex items-start justify-between gap-3">
                        <span
                          className={`grid h-14 w-14 place-items-center rounded-2xl ${
                            isPackages
                              ? "bg-rose-deep text-white"
                              : "bg-sand text-taupe-deep"
                          }`}
                        >
                          <Icon className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-sand bg-cream/80 px-2.5 py-1 text-[11px] font-semibold text-taupe-deep">
                          {entry.count}{" "}
                          {isPackages
                            ? entry.count === 1
                              ? "paquete"
                              : "paquetes"
                            : entry.count === 1
                              ? "servicio"
                              : "servicios"}
                        </span>
                      </div>

                      <h3 className="relative mt-5 font-display text-2xl font-medium leading-tight text-cocoa">
                        {entry.label}
                      </h3>
                      <p className="relative mt-2.5 flex-1 text-sm leading-relaxed text-warm-gray">
                        {entry.description}
                      </p>

                      <div className="relative mt-6 flex items-end justify-between gap-3 border-t border-sand pt-4">
                        <span className="text-sm text-warm-muted">
                          {entry.fromPrice != null ? (
                            <>
                              Desde{" "}
                              <span className="font-semibold text-taupe-deep">
                                {formatSoles(entry.fromPrice)}
                              </span>
                            </>
                          ) : (
                            "Atención personalizada"
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-deep transition-transform duration-300 group-hover:translate-x-0.5">
                          Ver más
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}

              <Reveal delay={entries.length * 70} className="h-full">
                <div className="flex h-full flex-col justify-between rounded-3xl border border-dashed border-taupe/40 bg-sand/60 p-7">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-taupe-deep shadow-sm">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="mt-5">
                    <h3 className="font-display text-2xl font-medium leading-tight text-cocoa">
                      ¿No sabes cuál elegir?
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-warm-gray">
                      Agenda una evaluación inicial y te orientamos hacia el
                      tratamiento que mejor acompaña tu momento.
                    </p>
                  </div>
                  <div className="mt-6 border-t border-taupe/20 pt-4">
                    <p className="text-sm font-semibold text-taupe-deep">
                      Te acompañamos a decidir
                    </p>
                    <a
                      href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
                        "Hola, me gustaría recibir orientación para elegir el tratamiento que mejor se adapte a mi caso.",
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-full border border-rose/30 bg-white/70 px-4 py-2 text-sm font-semibold text-rose-deep transition-colors hover:border-rose/60 hover:bg-white"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      Consultar por WhatsApp
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
