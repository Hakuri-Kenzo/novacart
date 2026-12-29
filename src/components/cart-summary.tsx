import { FREE_SHIPPING_FROM, cents, totals, type FilledLine } from "@/lib/shop";

export function CartSummary({ lines }: { lines: FilledLine[] }) {
  const { subtotal, shipping, total } = totals(lines);
  const left = FREE_SHIPPING_FROM - subtotal;
  return (
    <div>
      {left > 0 && subtotal > 0 && (
        <div className="mb-4">
          <p className="text-sm">Add {cents(left)} for free delivery</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-wash">
            <div className="h-full rounded-full bg-tag transition-[width] duration-300" style={{ width: `${(subtotal / FREE_SHIPPING_FROM) * 100}%` }} />
          </div>
        </div>
      )}
      <dl className="space-y-1.5 tabular-nums">
        <div className="flex justify-between"><dt className="text-muted">Items</dt><dd>{cents(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{shipping ? cents(shipping) : "Free"}</dd></div>
        <div className="flex justify-between pt-2 text-xl font-bold"><dt>Total</dt><dd>{cents(total)}</dd></div>
      </dl>
    </div>
  );
}
