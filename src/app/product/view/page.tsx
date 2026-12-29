import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductFromQuery } from "@/components/product-from-query";
import { LoadingRows } from "@/components/ui/states";

export const metadata: Metadata = { title: "Product" };

export default function ProductViewPage() {
  return <Suspense fallback={<LoadingRows />}><ProductFromQuery /></Suspense>;
}
