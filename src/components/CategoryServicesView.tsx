"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { useBooking } from "@/components/BookingProvider";
import { Reveal } from "@/components/Reveal";
import {
  getCategoryMeta,
  PACKAGE_CATEGORY_SLUG,
  PACKAGES_CATEGORY,
} from "@/data/categories";
import { formatDuration, formatSoles } from "@/lib/format";
import { getPublicPackages, getPublicServices } from "@/services/wellnessService";
import type { PublicPackage, PublicService } from "@/types/wellness";

interface CategoryServicesViewProps {
  categorySlug: string;
}

function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {[1, 2, 3, 4].map((key) => (
        <div
          key={key}
          className="animate-pulse rounded-3xl border border-sand bg-white p-7"
        >
          <div className="h-4 w-1/3 rounded bg-sand" />
          <div className="mt-4 h-6 w-2/3 rounded bg-sand" />
          <div className="mt-3 h-3 rounded bg-sand" />
          <div className="mt-2 h-3 w-5/6 rounded bg-sand" />
          <div className="mt-6 h-24 rounded-2xl bg-sand/70" />
          <div className="mt-6 h-10 w-1/2 rounded-full bg-sand" />
        </div>
      ))}
    </div>
  );
}

export default function CategoryServicesView({
  categorySlug,
}: CategoryServicesViewProps) {
  const { openBookingModal } = useBooking();
  const isPackages = categorySlug === PACKAGE_CATEGORY_SLUG;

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
        "No pudimos cargar los tratamientos en este momento. Reintenta en unos segundos.",
      );
      setServices([]);
      setPackages([]);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch inicial
    void load();
  }, [load]);

  const categoryServices = useMemo(() => {
    if (!services || isPackages) return [];
    return services.filter((service) => service.category === categorySlug);
  }, [services, isPackages, categorySlug]);

  const categoryPackages = useMemo(() => {
    if (!packages || !isPackages) return [];
    return packages;
  }, [packages, isPackages]);

  const loading = services === null || packages === null;
  const firstService = categoryServices[0];
  const meta = isPackages
    ? PACKAGES_CATEGORY
    : getCategoryMeta(
        categorySlug,
        firstService?.category_display || firstService?.category,
      );
  const title = isPackages
    ? PACKAGES_CATEGORY.label
    : firstService?.category_display || meta.label;
  const Icon = meta.icon;

  const total = isPackages ? categoryPackages.length : categoryServices.length;
  const notFound = !loading && !error && total === 0 && !isPackages;
  const emptyPackages = !loading && !error && isPackages && total === 0;

  return (
    <main className="flex-1">
      <section className="relative overflow-hidden border-b border-sand bg-gradient-to-b from-rose-soft/50 via-cream to-cream">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rose/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-sand/80 blur-3xl"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <Link
            href="/#servicios"
            className="inline-flex items-center gap-2 rounded-full border border-sand bg-white/80 px-4 py-2 text-sm font-semibold text-taupe-deep shadow-sm transition-all hover:-translate-y-0.5 hover:border-taupe/40 hover:text-cocoa"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver a categorías
          </Link>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-rose/30 bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-rose-deep">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {isPackages ? "Programas de bienestar" : "Categoría de servicios"}
              </span>

              <h1 className="mt-5 font-display text-4xl font-medium leading-tight text-cocoa sm:text-5xl">
                {title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-warm-gray sm:text-lg">
                {meta.description}
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-3xl border border-sand bg-white/80 p-5 shadow-sm">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-rose-soft text-rose-deep">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-cocoa">
                  {loading
                    ? "Cargando opciones..."
                    : `${total} ${
                        isPackages
                          ? total === 1
                            ? "paquete disponible"
                            : "paquetes disponibles"
                          : total === 1
                            ? "servicio disponible"
                            : "servicios disponibles"
                      }`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-warm-muted">
                  Reserva en línea y elige la fecha que mejor se adapte a ti.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading && !error ? <CatalogSkeleton /> : null}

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

          {notFound ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-sand bg-white p-10 text-center shadow-sm">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sand text-taupe-deep">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-medium text-cocoa">
                Categoría no encontrada
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-warm-gray">
                Esta categoría no tiene servicios publicados o cambió de nombre.
                Vuelve a nuestras categorías para descubrir todos los
                tratamientos disponibles.
              </p>
              <Link
                href="/#servicios"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Volver a categorías
              </Link>
            </div>
          ) : null}

          {emptyPackages ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-sand bg-white p-10 text-center shadow-sm">
              <h2 className="font-display text-2xl font-medium text-cocoa">
                Pronto tendremos nuevos paquetes
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-warm-gray">
                Estamos preparando programas especiales para ti. Mientras tanto,
                explora nuestras categorías de servicios.
              </p>
              <Link
                href="/#servicios"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Volver a categorías
              </Link>
            </div>
          ) : null}

          {!loading && !error && !isPackages && categoryServices.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {categoryServices.map((service, index) => (
                <Reveal key={service.id} delay={index * 70} className="h-full">
                  <article className="flex h-full flex-col rounded-3xl border border-sand bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose/40 hover:shadow-xl hover:shadow-[#c98a8a]/10 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-soft/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-deep">
                        {service.category_display || meta.label}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-xs font-semibold text-taupe-deep">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDuration(service.duration_minutes)}
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-2xl font-medium leading-tight text-cocoa sm:text-[1.7rem]">
                      {service.name}
                    </h2>

                    {service.description ? (
                      <p className="mt-2.5 text-sm leading-relaxed text-warm-gray">
                        {service.description}
                      </p>
                    ) : null}

                    {service.includes.length > 0 ? (
                      <div className="mt-5 rounded-2xl border border-sand bg-cream/70 p-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-taupe-deep">
                          Qué incluye
                        </p>
                        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                          {service.includes.map((item, itemIndex) => (
                            <li
                              key={`${service.id}-inc-${itemIndex}`}
                              className="flex items-start gap-2 text-sm leading-snug text-warm-gray"
                            >
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-rose-deep"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {service.protocol_notes.trim() ? (
                      <p className="mt-4 flex items-start gap-2 rounded-2xl border border-taupe/20 bg-sand/50 p-3 text-xs leading-relaxed text-taupe-deep">
                        <Sparkles
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        {service.protocol_notes}
                      </p>
                    ) : null}

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-sand pt-5">
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-warm-muted">
                          Inversión
                        </p>
                        <p className="font-display text-2xl font-semibold text-cocoa">
                          {formatSoles(service.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openBookingModal(service.id)}
                        className="inline-flex items-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-rose hover:shadow-md active:scale-[0.98]"
                      >
                        Reservar este servicio
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : null}

          {!loading && !error && isPackages && categoryPackages.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {categoryPackages.map((entry, index) => (
                <Reveal key={entry.id} delay={index * 70} className="h-full">
                  <article className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-rose/30 bg-gradient-to-br from-white via-cream to-rose-soft/50 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#c98a8a]/10 sm:p-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-rose/15 blur-2xl"
                    />

                    <div className="relative flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Paquete terapéutico
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-taupe-deep">
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                        {entry.total_sessions} sesiones
                      </span>
                      {entry.sauna_sessions > 0 ? (
                        <span className="inline-flex rounded-full bg-sand px-3 py-1 text-xs font-semibold text-taupe-deep">
                          {entry.sauna_sessions} con sauna
                        </span>
                      ) : null}
                    </div>

                    <h2 className="relative mt-4 font-display text-2xl font-medium leading-tight text-cocoa sm:text-[1.7rem]">
                      {entry.name}
                    </h2>

                    {entry.description ? (
                      <p className="relative mt-2.5 text-sm leading-relaxed text-warm-gray">
                        {entry.description}
                      </p>
                    ) : null}

                    <div className="relative mt-5 rounded-2xl border border-white/70 bg-white/70 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-taupe-deep">
                        Qué incluye
                      </p>
                      {entry.package_contents.length > 0 ? (
                        <ul className="mt-3 space-y-2">
                          {entry.package_contents.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-sm leading-snug text-warm-gray"
                            >
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-rose-deep"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-sm text-warm-gray">
                          {entry.total_sessions} sesiones de bienestar
                          personalizadas.
                        </p>
                      )}
                    </div>

                    {entry.validity_days > 0 ? (
                      <p className="relative mt-3 text-xs font-medium text-taupe-deep">
                        Vigencia: {entry.validity_days} días desde la compra.
                      </p>
                    ) : null}

                    <div className="relative mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-rose/20 pt-5">
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-warm-muted">
                          Inversión total
                        </p>
                        <p className="font-display text-2xl font-semibold text-cocoa">
                          {formatSoles(entry.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openBookingModal({ type: "PACKAGE", id: entry.id })
                        }
                        className="inline-flex items-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-rose hover:shadow-md active:scale-[0.98]"
                      >
                        Reservar este paquete
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : null}

          <div className="mt-12 flex flex-col items-center gap-4 rounded-3xl border border-sand bg-white/70 px-6 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
            <div>
              <h2 className="font-display text-2xl font-medium text-cocoa">
                ¿Necesitas orientación?
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-warm-gray">
                Escríbenos y te ayudamos a elegir el tratamiento ideal para tu
                momento.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/#servicios"
                className="inline-flex items-center gap-2 rounded-full border border-taupe/30 bg-white px-5 py-2.5 text-sm font-semibold text-taupe-deep transition-colors hover:border-taupe/60 hover:text-cocoa"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Volver a categorías
              </Link>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="inline-flex items-center gap-2 rounded-full bg-rose-deep px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose"
              >
                Agendar cita
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
