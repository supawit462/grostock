import { useQuery } from "@tanstack/react-query";
import { formatBaht, formatStock } from "@/lib/format";
import { getTodaySales, TODAY_SALES_KEY } from "@/lib/sales";
import { cn } from "@/lib/utils";

function Cell({
  label,
  value,
  wide,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card px-3 py-3 shadow-[var(--shadow-card)]",
        wide && "sm:px-4",
      )}
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold tabular-nums sm:text-base">{value}</p>
    </div>
  );
}

export function TodaySalesPanel() {
  const query = useQuery({
    queryKey: TODAY_SALES_KEY,
    queryFn: () => getTodaySales(),
  });
  const data = query.data;

  if (query.isPending) {
    return (
      <div className="grid gap-2">
        <div className="grid grid-cols-3 gap-2">
          <div className="h-16 animate-pulse rounded-xl bg-muted" />
          <div className="h-16 animate-pulse rounded-xl bg-muted" />
          <div className="h-16 animate-pulse rounded-xl bg-muted" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="h-16 animate-pulse rounded-xl bg-muted" />
          <div className="h-16 animate-pulse rounded-xl bg-muted" />
          <div className="h-16 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (query.isError || !data) {
    return <p className="text-sm text-muted-foreground">โหลดยอดขายวันนี้ไม่สำเร็จ</p>;
  }

  return (
    <section className="grid gap-2" aria-label="ยอดขายวันนี้">
      <div className="grid grid-cols-3 gap-2">
        <Cell wide label="ยอดขายวันนี้" value={formatBaht(data.total)} />
        <Cell wide label="บิลวันนี้" value={formatStock(data.bills)} />
        <Cell wide label="สินค้าที่ขายวันนี้" value={formatStock(data.itemsSold)} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Cell label="เงินสด" value={formatBaht(data.cash)} />
        <Cell label="โอนเงิน" value={formatBaht(data.transfer)} />
        <Cell label="PromptPay" value={formatBaht(data.promptpay)} />
      </div>
    </section>
  );
}
