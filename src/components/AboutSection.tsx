import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";

import { Reveal } from "@/components/Reveal";

export default function AboutSection() {
  return (
    <section id="nosotros" className="relative overflow-hidden py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-rose-soft/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-sand/70 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-14 xl:gap-20">
          {/* Columna de introducción */}
          <div>
            <Reveal direction="up">
              <span className="inline-flex items-center rounded-full border border-rose/30 bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-rose-deep">
                Sobre nosotros
              </span>

              <h2 className="mt-5 font-display text-3xl font-medium leading-tight tracking-tight text-cocoa sm:text-4xl lg:text-5xl">
                Tu cuerpo merece un abordaje que{" "}
                <span className="italic text-rose-deep">lo escuche</span>
              </h2>
              <span
                aria-hidden="true"
                className="mt-5 block h-1 w-16 rounded-full bg-rose"
              />
            </Reveal>

            <Reveal delay={90}>
              <p className="mt-6 text-base leading-relaxed text-warm-gray sm:text-lg">
                En{" "}
                <strong className="font-semibold text-cocoa">
                  Quiropraxia Bienestar
                </strong>{" "}
                creemos que el dolor no solo debe aliviarse, sino que también
                debemos buscar comprender su origen. Nuestro propósito es
                identificar los factores que contribuyen a tus molestias
                —postura, tensión, sobrecarga o alteraciones de movilidad— y
                favorecer el equilibrio y bienestar de tu cuerpo mediante una
                atención personalizada.
              </p>
              <p className="mt-4 text-base leading-relaxed text-warm-gray sm:text-lg">
                Cada plan se construye a partir de una evaluación inicial,
                combinando técnicas quiroprácticas, terapia manual y orientación
                para que aprendas a cuidar tu cuerpo en el día a día.
              </p>
            </Reveal>
          </div>

          {/* Columna de cuidado integral */}
          <div>
            <Reveal delay={180}>
              <div className="relative overflow-hidden rounded-3xl border border-rose/30 bg-gradient-to-br from-rose-soft via-white to-sand p-5 shadow-lg shadow-[#b08d79]/10 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-10 top-1/2 h-32 w-32 -translate-y-1/2 rounded-full bg-rose/15 blur-2xl"
                />
                <Leaf
                  aria-hidden="true"
                  className="absolute right-4 top-3 h-8 w-8 -rotate-12 text-rose/70"
                />

                <div className="relative flex items-center gap-4 pr-6 sm:gap-6 sm:pr-10">
                  <Image
                    src="/assets/img/image.png"
                    alt="Ilustración de una mujer gestante"
                    width={160}
                    height={160}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover sm:h-20 sm:w-20"
                  />
                  <span
                    aria-hidden="true"
                    className="h-16 w-px shrink-0 bg-rose/40 sm:h-20"
                  />
                  <p className="text-lg font-semibold leading-snug text-cocoa sm:text-xl">
                    Un espacio para todos, con un cuidado especial{" "}
                    <span className="italic text-rose-deep">
                      para la mujer.
                    </span>
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={240}>
              <p className="mt-6 text-base leading-relaxed text-warm-gray sm:text-lg">
                Acompañamos a la mujer en las diferentes etapas de su vida,
                brindando atención corporal adaptada durante el embarazo y el
                posparto, masajes especializados y cuidados orientados a su
                bienestar físico y emocional.
              </p>
            </Reveal>

            <Reveal delay={300}>
              <div className="mt-7 flex items-center gap-4 sm:gap-5">
                <Leaf
                  aria-hidden="true"
                  className="h-7 w-7 shrink-0 -rotate-12 text-taupe sm:h-8 sm:w-8"
                />
                <span
                  aria-hidden="true"
                  className="h-12 w-px shrink-0 bg-taupe/30"
                />
                <p className="text-base font-medium italic leading-relaxed text-taupe-deep sm:text-lg">
                  Porque cada cuerpo tiene una historia y merece ser cuidado.
                </p>
              </div>
            </Reveal>

            <Reveal delay={360}>
              <Link
                href="/#servicios"
                className="btn-glow mt-8 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-rose-deep px-6 text-base font-semibold text-white transition-colors hover:bg-rose active:scale-[0.98] sm:text-lg"
              >
                Conoce nuestros servicios
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
