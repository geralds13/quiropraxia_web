"use client";

import { CalendarCheck, Mail, MapPin } from "lucide-react";

import { useBooking } from "@/components/BookingProvider";
import { Reveal } from "@/components/Reveal";
import { CONTACT } from "@/data/site";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21.5a9.5 9.5 0 1 0-8.2-4.7L2.5 21.5l4.8-1.2a9.5 9.5 0 0 0 4.7 1.2Z" />
      <path d="M9.1 8c.2-.5.4-.5.7-.5h.4c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.2-.2.3 0 .6.3.6 1 1.5 1.8 2 .3.2.5.1.6 0l.6-.6c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.2.3.4 0 .3-.1 1-.5 1.4-.4.4-1.1.7-1.8.6-1.1-.1-2.6-.8-3.9-2-1.2-1.2-1.9-2.7-2-3.8-.1-.7.2-1.4.6-1.8Z" />
    </svg>
  );
}

export default function AppointmentCTA() {
  const { openBookingModal } = useBooking();

  return (
    <section id="cita" className="relative py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-rose/25 bg-gradient-to-br from-rose-soft via-cream to-sand p-6 shadow-xl shadow-[#b08d79]/10 sm:p-10 lg:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-rose/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-white/60 blur-3xl"
            />

            <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
              {/* Introducción */}
              <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                <span className="inline-flex items-center gap-2 rounded-full border border-rose/30 bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-rose-deep">
                  <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                  Agendar cita
                </span>

                <h2 className="mt-5 font-display text-3xl font-medium leading-tight tracking-tight text-cocoa sm:text-4xl lg:text-5xl">
                  Da el primer paso hacia{" "}
                  <span className="italic text-rose-deep">tu bienestar</span>
                </h2>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-warm-gray sm:text-lg">
                  Reserva en línea el servicio, la fecha y el horario de tu
                  preferencia. Nuestro equipo se comunicará contigo por WhatsApp
                  para confirmar los detalles de tu cita.
                </p>
              </div>

              {/* Contacto + CTA */}
              <div className="flex flex-col">
                <ul className="space-y-5">
                  <li className="flex items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-taupe-deep shadow-sm">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-lg font-bold text-cocoa sm:text-xl">
                        {CONTACT.addressShort}
                      </p>
                      <p className="mt-1 text-sm leading-snug text-warm-gray sm:text-base">
                        {CONTACT.addressReference}
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-taupe-deep shadow-sm">
                      <WhatsAppIcon className="h-5 w-5" />
                    </span>
                    <a
                      href={`https://wa.me/${CONTACT.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pt-2 text-lg font-bold text-cocoa transition-colors hover:text-rose-deep sm:text-xl"
                    >
                      {CONTACT.phoneLocal}
                    </a>
                  </li>

                  <li className="flex items-center gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-taupe-deep shadow-sm">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <a
                      href={`mailto:${CONTACT.email}`}
                      className="break-all text-base text-cocoa transition-colors hover:text-rose-deep sm:text-lg"
                    >
                      {CONTACT.email}
                    </a>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => openBookingModal()}
                  className="btn-glow mt-7 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-6 text-base font-semibold text-white transition-colors hover:bg-rose active:scale-[0.98] sm:text-lg"
                >
                  <CalendarCheck className="h-5 w-5" aria-hidden="true" />
                  Reservar mi cita online
                </button>

                <p className="mt-3 text-center text-xs leading-relaxed text-warm-muted sm:text-sm">
                  Reserva 100% en línea en pocos pasos, con confirmación de
                  disponibilidad en tiempo real.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
