import type { Metadata } from "next";

import CategoryServicesView from "@/components/CategoryServicesView";
import { getCategoryMeta, PACKAGE_CATEGORY_SLUG } from "@/data/categories";

export const instant = false;

interface CategoryPageProps {
  params: Promise<{ categoria: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { categoria } = await params;
  const slug = decodeURIComponent(categoria);
  const meta =
    slug === PACKAGE_CATEGORY_SLUG
      ? getCategoryMeta(PACKAGE_CATEGORY_SLUG)
      : getCategoryMeta(slug);

  return {
    title: `${meta.label} | Quiropraxia Bienestar`,
    description: meta.description,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { categoria } = await params;
  return <CategoryServicesView categorySlug={decodeURIComponent(categoria)} />;
}
