import type { Metadata } from "next";
import { StoreAdmin } from "@/components/admin/store-admin";

export const metadata: Metadata = { title: "Store admin", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-10 md:px-8">
      <h1 className="mb-8 text-5xl font-extrabold tracking-[-0.05em]">Store admin</h1>
      <StoreAdmin />
    </div>
  );
}
