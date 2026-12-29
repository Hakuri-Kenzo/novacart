"use client";

import { orders, products } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { StaffGate } from "../ui/staff-gate";
import { LoadError, LoadingRows } from "../ui/states";
import { Tabs } from "../ui/tabs";
import { Inventory } from "./inventory";
import { OrderDesk } from "./order-desk";
import { Overview } from "./overview";
import { ProductManager } from "./product-manager";

export function StoreAdmin() {
  const items = useCollection(products);
  const sales = useCollection(orders);
  const reload = () => {
    void products.reload();
    void orders.reload();
  };
  const low = items.rows.filter((p) => p.stock <= p.lowStockAt).length;
  return (
    <StaffGate onReady={reload} onReset={() => { products.resetDemo(); orders.resetDemo(); }}>
      {items.status === "error" || sales.status === "error" ? (
        <LoadError what="the store" detail={items.error ?? sales.error} onRetry={reload} />
      ) : items.status === "loading" || sales.status === "loading" ? (
        <LoadingRows />
      ) : (
        <Tabs
          label="Store sections"
          tabs={[
            { label: "Overview", content: <Overview items={items.rows} sales={sales.rows} /> },
            { label: "Orders", count: sales.rows.filter((o) => o.status === "Placed").length, content: <OrderDesk rows={sales.rows} /> },
            { label: "Inventory", count: low, content: <Inventory rows={items.rows} /> },
            { label: "Products", content: <ProductManager rows={items.rows} /> },
          ]}
        />
      )}
    </StaffGate>
  );
}
