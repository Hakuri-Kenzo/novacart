"use client";

import { useSearchParams } from "next/navigation";
import { ProductDetail } from "./product-detail";

export function ProductFromQuery() {
  return <ProductDetail id={useSearchParams().get("id") ?? ""} />;
}
