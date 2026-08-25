import { createFileRoute } from "@tanstack/react-router";
import { TodaySalesPanel } from "@/components/today-sales";

export const Route = createFileRoute("/_authenticated/summary")({
  component: SummaryPage,
});

function SummaryPage() {
  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">ยอดขายวันนี้</h1>
        <p className="text-sm text-muted-foreground">
          สรุปเรียลไทม์จากบิลที่ชำระแล้ว อัปเดตทันทีหลังคิดเงิน
        </p>
      </div>
      <TodaySalesPanel />
    </div>
  );
}
