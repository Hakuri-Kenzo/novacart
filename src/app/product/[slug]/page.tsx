import type { Metadata } from "next";
import { ProductDetail } from "@/components/product-detail";
import { photoUrl } from "@/lib/photo-url";
import { seedProducts } from "@/lib/seed";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => seedProducts.map((p) => ({ slug: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = seedProducts.find((x) => x.id === slug);
  if (!p) return {};
  return { title: p.name, description: p.blurb, openGraph: { title: p.name, description: p.blurb, images: [photoUrl(p.image, 1100)] } };
}

export default async function ProductPage({ params }: Props) {
  return <ProductDetail id={(await params).slug} />;
}
