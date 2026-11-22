import {
  Activity,
  Droplets,
  Flame,
  Flower2,
  HeartHandshake,
  Package,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export const PACKAGE_CATEGORY_SLUG = "paquetes";

export interface CategoryMeta {
  slug: string;
  label: string;
  description: string;
  icon: LucideIcon;
  order: number;
}

/**
 * Metadatos editoriales de las categorías conocidas del backend.
 * El nombre visible definitivo proviene siempre de ``category_display``;
 * estos valores son respaldo y guía visual para la landing pública.
 */
export const CATEGORY_META: Record<string, CategoryMeta> = {
  chiropractic: {
    slug: "chiropractic",
    label: "Quiropraxia y ajustes",
    description:
      "Ajustes precisos y quiromasaje para devolver la movilidad, aliviar el dolor y equilibrar tu cuerpo.",
    icon: Activity,
    order: 1,
  },
  massage: {
    slug: "massage",
    label: "Masajes terapéuticos",
    description:
      "Terapia manual descontracturante que libera la tensión acumulada y te devuelve una sensación de ligereza.",
    icon: Flower2,
    order: 2,
  },
  sauna: {
    slug: "sauna",
    label: "Sauna y bienestar",
    description:
      "Calor terapéutico para relajar la musculatura, renovar la energía y acompañar tu recuperación.",
    icon: Flame,
    order: 3,
  },
  drainage: {
    slug: "drainage",
    label: "Drenaje linfático",
    description:
      "Manipulaciones suaves que activan la circulación, reducen la hinchazón y cuidan tu bienestar integral.",
    icon: Droplets,
    order: 4,
  },
  "pre-post-natal": {
    slug: "pre-post-natal",
    label: "Prenatal y posparto",
    description:
      "Acompañamiento cálido y seguro para la mujer en cada etapa: embarazo, posparto y cierre de caderas.",
    icon: HeartHandshake,
    order: 5,
  },
};

export const PACKAGES_CATEGORY: CategoryMeta = {
  slug: PACKAGE_CATEGORY_SLUG,
  label: "Paquetes de bienestar",
  description:
    "Programas de varias sesiones con mejor precio, seguimiento continuo y una experiencia pensada para sostener tus resultados.",
  icon: Package,
  order: 99,
};

const FALLBACK_ICONS: LucideIcon[] = [
  Sparkles,
  Flower2,
  HeartHandshake,
  Droplets,
  Flame,
  Activity,
];

/** Devuelve los metadatos de una categoría con respaldo seguro. */
export function getCategoryMeta(
  slug: string,
  fallbackLabel?: string,
): CategoryMeta {
  if (slug === PACKAGE_CATEGORY_SLUG) return PACKAGES_CATEGORY;
  const known = CATEGORY_META[slug];
  if (known) return known;
  const index = Math.abs(
    Array.from(slug).reduce((acc, char) => acc + char.charCodeAt(0), 0),
  );
  return {
    slug,
    label: fallbackLabel || "Servicios de bienestar",
    description:
      "Tratamientos diseñados para acompañar tu recuperación y tu bienestar integral.",
    icon: FALLBACK_ICONS[index % FALLBACK_ICONS.length],
    order: 50,
  };
}

/** Ruta hija para explorar una categoría o todos los paquetes. */
export function getCategoryHref(slug: string): string {
  return `/servicios/${encodeURIComponent(slug)}`;
}
