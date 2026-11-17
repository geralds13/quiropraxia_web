"use client";

import {
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

import { useBooking } from "@/components/BookingProvider";
import { Reveal } from "@/components/Reveal";
import { BRAND, SPECIALTIES } from "@/data/site";

const TRUST = [
  { icon: ShieldCheck, label: "Profesionales certificados" },
  { icon: Sparkles, label: "Atención personalizada" },
  { icon: UserCheck, label: "Sin fármacos invasivos" },
];

export default function HeroSection() {
  const { openBookingModal } = useBooking();

  return (
    <section id="inicio" className="relative overflow-hidden">
      {/* Resplandores decorativos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-wellness-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-wellness-accent/20 blur-3xl"
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-b from-wellness-card to-wellness-darkBg px-5 py-8 shadow-2xl shadow-black/40 sm:px-9 sm:py-11 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:rounded-[2rem] lg:px-12 lg:py-14 xl:px-16">
          {/* Brillo interno sutil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-wellness-500/10 blur-3xl"
          />

          <Reveal className="relative flex flex-col items-center text-center lg:items-start lg:text-left">
            <span className="w-full rounded-full border border-wellness-500/30 bg-wellness-500/10 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-wellness-400 sm:text-xs lg:w-auto lg:px-5">
              Quiropraxia Bienestar
            </span>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:mt-7 lg:text-5xl xl:text-6xl">
              Alivio del dolor,{" "}
              <span className="bg-gradient-to-r from-wellness-400 via-wellness-primary to-wellness-accent bg-clip-text text-transparent">
                equilibrio corporal y cuidado integral de la mujer.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Cuidados de tu salud y bienestar con terapias quiroprácticas,
              masajes especializados y atención personalizada. Además,
              acompañamos a la mujer en cada etapa de su vida, con cuidados
              especiales durante el embarazo y el posparto.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center lg:w-auto lg:justify-start">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="btn-glow animate-glow-pulse inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-wellness-primary to-wellness-accent px-7 text-base font-semibold text-white active:scale-[0.98] sm:w-auto"
              >
                Agendar mi cita
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <a
                href="#servicios"
                className="hidden h-13 items-center justify-center rounded-xl border border-wellness-border bg-wellness-card/60 px-7 text-base font-semibold text-slate-200 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-wellness-500/50 hover:text-white active:scale-[0.98] lg:inline-flex"
              >
                Explorar servicios
              </a>
            </div>
          </Reveal>

          {/* Panel de apoyo: solo desktop */}
          <Reveal delay={150} direction="left" className="hidden lg:block">
            <div className="glass-card rounded-3xl border border-white/10 p-7">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-wellness-500 to-wellness-accent text-white shadow-lg shadow-wellness-500/25">
                  <HeartPulse className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-lg font-bold text-white">{BRAND.name}</p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-wellness-400">
                    {BRAND.tagline}
                  </p>
                </div>
              </div>

              <ul className="mt-6 space-y-3">
                {SPECIALTIES.map((specialty) => (
                  <li
                    key={specialty}
                    className="flex items-center gap-3 rounded-xl border border-wellness-border bg-wellness-darkBg/40 px-4 py-3 text-sm font-medium text-slate-200"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-wellness-400"
                      aria-hidden="true"
                    />
                    {specialty}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-wellness-border pt-5">
                {TRUST.map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-wellness-border bg-white/5 px-3 py-1.5 text-[11px] font-medium text-slate-300"
                  >
                    <Icon
                      className="h-3.5 w-3.5 text-wellness-400"
                      aria-hidden="true"
                    />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
