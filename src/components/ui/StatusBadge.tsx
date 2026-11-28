import type { OrderStatus } from "@/lib/types";
import { getStatusMeta } from "@/lib/format";

export function StatusBadge({ status }: { status: OrderStatus }) {
  const st = getStatusMeta(status);
  return (
    <span
      className={`whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${st.badgeClass}`}
    >
      <span className="tag-dot" />
      <span>{st.label}</span>
    </span>
  );
}
