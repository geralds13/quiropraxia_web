"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Flower2,
  HeartHandshake,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

import { useBooking } from "@/components/BookingProvider";
import { Reveal } from "@/components/Reveal";
import { BRAND, SPECIALTIES } from "@/data/site";

const TRUST = [
  { icon: ShieldCheck, label: "Atención personalizada" },
  { icon: Sparkles, label: "Cuidado integral del cuerpo" },
  { icon: UserCheck, label: "Seguimiento terapéutico" },
];

export default function HeroSection() {
  const { openBookingModal } = useBooking();

  return (
    <section id="inicio" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-rose-soft/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-sand/90 blur-3xl"
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="relative overflow-hidden rounded-[2rem] border border-sand bg-gradient-to-br from-white via-cream to-rose-soft/50 px-5 py-9 shadow-xl shadow-[#b08d79]/10 sm:px-9 sm:py-12 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:px-12 lg:py-14 xl:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/3 h-56 w-72 -translate-x-1/2 rounded-full bg-rose/10 blur-3xl"
          />

          <Reveal className="relative flex flex-col items-center text-center lg:items-start lg:text-left">
            <span className="w-full rounded-full border border-rose/30 bg-white/70 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-rose-deep sm:text-xs lg:w-auto lg:px-5">
              Tu bienestar empieza aquí
            </span>

            <h1 className="mt-6 font-display text-4xl font-medium leading-[1.08] tracking-tight text-cocoa sm:text-5xl lg:mt-7 lg:text-6xl xl:text-[4.2rem]">
              Cuida tu cuerpo,{" "}
              <span className="italic text-rose-deep">
                honra tu bienestar.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-warm-gray sm:text-lg">
              Terapias quiroprácticas, masajes especializados y experiencias de
              bienestar diseñadas para acompañarte en cada etapa de tu vida. Te
              brindamos una atención personalizada, enfocada en el alivio del
              dolor, la movilidad y el cuidado integral del cuerpo, con especial
              dedicación al bienestar femenino.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center lg:w-auto lg:justify-start">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="btn-glow animate-glow-pulse inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-7 text-base font-semibold text-white transition-colors hover:bg-rose active:scale-[0.98] sm:w-auto"
              >
                Agendar mi cita
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <Link
                href="/#servicios"
                className="hidden h-13 items-center justify-center rounded-full border border-taupe/30 bg-white/70 px-7 text-base font-semibold text-taupe-deep backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-taupe/60 hover:text-cocoa active:scale-[0.98] lg:inline-flex"
              >
                Explorar servicios
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-2 lg:justify-start">
              {TRUST.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white/70 px-3 py-1.5 text-[11px] font-medium text-warm-gray"
                >
                  <Icon
                    className="h-3.5 w-3.5 text-taupe"
                    aria-hidden="true"
                  />
                  {label}
                </span>
              ))}
            </div>
          </Reveal>

          {/* Panel editorial de apoyo: solo desktop */}
          <Reveal delay={150} direction="left" className="hidden lg:block">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/80 p-7 shadow-lg shadow-[#b08d79]/10 backdrop-blur">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-rose/15 blur-2xl"
              />

              <div className="relative flex items-center gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-rose-soft text-rose-deep">
                  <HeartPulse className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-xl font-semibold text-cocoa">
                    {BRAND.name}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-taupe">
                    {BRAND.tagline}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-sand bg-cream/70 px-4 py-3">
                <Flower2
                  className="h-5 w-5 shrink-0 text-rose-deep"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium leading-snug text-warm-gray">
                  Un espacio sereno para escuchar tu cuerpo y volver a tu
                  equilibrio.
                </p>
              </div>

              <ul className="mt-5 space-y-2.5">
                {SPECIALTIES.map((specialty) => (
                  <li
                    key={specialty}
                    className="flex items-center gap-3 rounded-xl border border-sand bg-white px-4 py-3 text-sm font-medium text-warm-gray"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-rose-deep"
                      aria-hidden="true"
                    />
                    {specialty}
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-taupe-deep px-4 py-3.5 text-white">
                <HeartHandshake
                  className="h-5 w-5 shrink-0"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium leading-snug">
                  Cuidado especial en el embarazo y el posparto.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
