import { ArrowRight, Leaf } from "lucide-react";

import { Reveal } from "@/components/Reveal";

function MotherIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="35" cy="10.5" r="6.5" />
      <path d="M30 17.5c-3.6 4.6-5.2 9.2-5.7 13.8-.4 3.7.6 7 2.6 9.8" />
      <path d="M30 17.5c5.2 2 7.8 6.1 8.3 11.8.5 6.1-2.1 10.7-6.7 12.7" />
      <path d="M24.6 31.4c3.6-.6 7.6.4 10.2 3.4" />
      <path d="M27.6 43.2 24.8 57" />
      <path d="M33.2 43.2 36.4 57" />
      <path d="M21.2 57h7.4M33 57h7.4" />
      <path
        d="M38 36.8c-1.6-1.3-3.8.1-3.8 2 0 2.4 3.8 4.7 3.8 4.7s3.8-2.3 3.8-4.7c0-1.9-2.2-3.3-3.8-2Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export default function AboutSection() {
  return (
    <section id="nosotros" className="relative overflow-hidden py-20">
      {/* Resplandores decorativos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-wellness-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-wellness-accent/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-14 xl:gap-20">
          {/* Columna de introducción */}
          <div>
            <Reveal direction="up">
              <span className="inline-flex items-center rounded-full border border-wellness-500/40 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-wellness-400">
                Sobre nosotros
              </span>

              <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Tu cuerpo merece un abordaje que{" "}
                <span className="bg-gradient-to-r from-wellness-400 to-wellness-accent bg-clip-text text-transparent">
                  lo escuche
                </span>
              </h2>
              <span
                aria-hidden="true"
                className="mt-5 block h-1.5 w-16 rounded-full bg-gradient-to-r from-wellness-primary to-wellness-accent"
              />
            </Reveal>

            <Reveal delay={90}>
              <p className="mt-6 text-base leading-relaxed text-slate-300 sm:text-lg">
                En{" "}
                <strong className="font-semibold text-white">
                  Quiropraxia Bienestar
                </strong>{" "}
                creemos que el dolor no solo debe aliviarse, sino que también
                debemos buscar comprender su origen. Nuestro propósito es
                identificar los factores que contribuyen a tus molestias
                —postura, tensión, sobrecarga o alteraciones de movilidad— y
                favorecer el equilibrio y bienestar de tu cuerpo mediante una
                atención personalizada.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                Cada plan se construye a partir de una evaluación inicial,
                combinando técnicas quiroprácticas, terapia manual y orientación
                para que aprendas a cuidar tu cuerpo en el día a día.
              </p>
            </Reveal>
          </div>

          {/* Columna de cuidado integral */}
          <div>
            <Reveal delay={180}>
              <div className="relative overflow-hidden rounded-2xl border border-wellness-500/40 bg-gradient-to-r from-wellness-card via-[#0e2b2a] to-wellness-600/25 p-5 shadow-lg shadow-wellness-500/5 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-10 top-1/2 h-32 w-32 -translate-y-1/2 rounded-full bg-wellness-500/10 blur-2xl"
                />
                <Leaf
                  aria-hidden="true"
                  className="absolute right-4 top-3 h-8 w-8 -rotate-12 text-wellness-400/80"
                />

                <div className="relative flex items-center gap-4 pr-6 sm:gap-6 sm:pr-10">
                  <MotherIcon className="h-16 w-16 shrink-0 text-wellness-300 sm:h-20 sm:w-20" />
                  <span
                    aria-hidden="true"
                    className="h-16 w-px shrink-0 bg-wellness-400/50 sm:h-20"
                  />
                  <p className="text-lg font-semibold leading-snug text-white sm:text-xl">
                    Un espacio para todos, con un cuidado especial{" "}
                    <span className="bg-gradient-to-r from-wellness-400 to-wellness-accent bg-clip-text text-transparent">
                      para la mujer.
                    </span>
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={240}>
              <p className="mt-6 text-base leading-relaxed text-slate-300 sm:text-lg">
                Acompañamos a la mujer en las diferentes etapas de su vida,
                brindando atención corporal adaptada durante el embarazo y el
                posparto, drenaje linfático, masajes especializados y cuidados
                orientados a su bienestar físico y emocional.
              </p>
            </Reveal>

            <Reveal delay={300}>
              <div className="mt-7 flex items-center gap-4 sm:gap-5">
                <Leaf
                  aria-hidden="true"
                  className="h-7 w-7 shrink-0 -rotate-12 text-wellness-400 sm:h-8 sm:w-8"
                />
                <span
                  aria-hidden="true"
                  className="h-12 w-px shrink-0 bg-wellness-400/50"
                />
                <p className="text-base font-medium italic leading-relaxed text-white sm:text-lg">
                  Porque cada cuerpo tiene una historia y merece ser cuidado.
                </p>
              </div>
            </Reveal>

            <Reveal delay={360}>
              <a
                href="#servicios"
                className="btn-glow mt-8 inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-wellness-primary to-wellness-accent px-6 text-base font-semibold text-white active:scale-[0.98] sm:text-lg"
              >
                Conoce nuestros servicios
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
