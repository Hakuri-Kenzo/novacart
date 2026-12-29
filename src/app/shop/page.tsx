import type { Metadata } from "next";
import { Suspense } from "react";
import { Shop } from "@/components/shop";
import { LoadingRows } from "@/components/ui/states";

export const metadata: Metadata = { title: "Shop everything", description: "Search and filter the full catalogue." };

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-10 md:px-8">
      <Suspense fallback={<LoadingRows />}><Shop /></Suspense>
    </div>
  );
}
