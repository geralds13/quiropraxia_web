"use client";

import Link from "next/link";
import { useState } from "react";
import { HeartPulse, Menu, Phone, X } from "lucide-react";

import { useBooking } from "@/components/BookingProvider";
import { BRAND, CONTACT, NAV_LINKS } from "@/data/site";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { openBookingModal } = useBooking();

  return (
    <header className="animate-step-in sticky top-0 z-50 border-b border-sand/80 bg-cream/90 shadow-sm shadow-[#b08d79]/5 backdrop-blur-xl">
      {/* Franja superior con datos rápidos */}
      <div className="bg-rose-deep text-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 py-2 text-[11px] font-semibold tracking-wide sm:px-6 lg:px-8">
          <span className="truncate">
            {BRAND.tagline} — Tarapoto, San Martín
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <a href={`tel:+${CONTACT.phone}`} className="hover:underline">
              {CONTACT.phoneDisplay}
            </a>
          </span>
        </div>
      </div>

      <div className="mx-auto flex h-18 w-full max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/#inicio" className="flex shrink-0 items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full border border-taupe/25 bg-sand text-taupe-deep transition-transform duration-300 hover:scale-105">
            <HeartPulse className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-display text-lg font-semibold tracking-wide text-cocoa">
              {BRAND.name}
            </span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-taupe">
              Cuidado femenino
            </span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-warm-gray transition-all hover:bg-rose-soft/60 hover:text-cocoa active:scale-[0.97]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => openBookingModal()}
            className="btn-glow hidden h-11 items-center rounded-full bg-rose-deep px-5 text-sm font-semibold text-white transition-colors hover:bg-rose active:scale-[0.97] sm:inline-flex"
          >
            Agendar Cita
          </button>

          <button
            type="button"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="grid h-11 w-11 place-items-center rounded-full border border-sand bg-white/70 text-taupe-deep transition-all hover:border-taupe/40 hover:text-cocoa active:scale-[0.95] lg:hidden"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div className="animate-step-in border-t border-sand bg-cream/98 backdrop-blur-xl lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-warm-gray transition-all hover:bg-rose-soft/60 hover:text-cocoa active:scale-[0.98]"
              >
                {link.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openBookingModal();
              }}
              className="btn-glow mt-2 inline-flex h-12 items-center justify-center rounded-full bg-rose-deep text-sm font-semibold text-white transition-colors hover:bg-rose active:scale-[0.98]"
            >
              Agendar Cita
            </button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
