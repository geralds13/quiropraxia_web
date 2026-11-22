import Link from "next/link";
import { Clock, HeartPulse, Mail, MapPin, Phone } from "lucide-react";

import { Reveal } from "@/components/Reveal";
import { BRAND, CONTACT, NAV_LINKS } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-sand bg-sand/70">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Marca */}
        <Reveal>
          <Link href="/#inicio" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-taupe/20 bg-white text-taupe-deep">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold text-cocoa">
              {BRAND.name}
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-warm-gray">
            {BRAND.tagline}. Centro de quiropraxia clínica dedicado al alivio
            del dolor, la alineación vertebral y el bienestar integral de
            nuestras pacientes.
          </p>
        </Reveal>

        {/* Enlaces */}
        <Reveal delay={80}>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-taupe-deep">
            Secciones
          </h3>
          <ul className="mt-4 space-y-2.5">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-block text-sm text-warm-gray transition-all hover:translate-x-0.5 hover:text-rose-deep"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Horario */}
        <Reveal delay={160}>
          <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-taupe-deep">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Horario de atención
          </h3>
          <ul className="mt-4 space-y-2.5">
            {CONTACT.hours.map((row) => (
              <li key={row.days} className="text-sm text-warm-gray">
                <span className="block text-warm-muted">{row.days}</span>
                <span className="font-medium text-cocoa">{row.time}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Contacto */}
        <Reveal delay={240}>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-taupe-deep">
            Contacto
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-warm-gray">
            <li className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-taupe-deep"
                aria-hidden="true"
              />
              {CONTACT.address}
            </li>
            <li>
              <a
                href={`tel:+${CONTACT.phone}`}
                className="flex items-center gap-2.5 transition-colors hover:text-rose-deep"
              >
                <Phone
                  className="h-4 w-4 shrink-0 text-taupe-deep"
                  aria-hidden="true"
                />
                {CONTACT.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${CONTACT.email}`}
                className="flex items-center gap-2.5 transition-colors hover:text-rose-deep"
              >
                <Mail
                  className="h-4 w-4 shrink-0 text-taupe-deep"
                  aria-hidden="true"
                />
                {CONTACT.email}
              </a>
            </li>
          </ul>
          <Link
            href="/#cita"
            className="btn-glow mt-5 inline-flex h-11 items-center rounded-full bg-rose-deep px-5 text-sm font-semibold text-white transition-colors hover:bg-rose active:scale-[0.97]"
          >
            Agendar Cita
          </Link>
        </Reveal>
      </div>

      <div className="border-t border-taupe/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-warm-muted sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 {BRAND.name} — Todos los derechos reservados.</p>
          <p>Quiropraxia clínica · Tarapoto, San Martín · Perú</p>
        </div>
      </div>
    </footer>
  );
}
