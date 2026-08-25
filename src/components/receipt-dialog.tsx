import { useState } from "react";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBaht, formatDateTime, PAYMENT_LABELS } from "@/lib/format";
import { receiptNumber, receiptText, renderReceiptPng, type ReceiptData } from "@/lib/receipt";
import { errorMessage } from "@/lib/utils";

function Dash() {
  return <div className="border-t border-dashed border-[#c4b8aa]" aria-hidden="true" />;
}

function ReceiptSlip({ receipt }: { receipt: ReceiptData }) {
  return (
    <article className="mx-auto w-[320px] bg-[#fffaf3] px-4 py-5 text-[#1c1917] shadow-[0_10px_28px_rgba(28,25,23,0.08)]">
      <header className="text-center">
        <h3 className="text-[20px] font-bold leading-tight tracking-tight">{receipt.shopName || "Grostock"}</h3>
        <p className="mt-1 text-[12px] text-[#6b645c]">ใบเสร็จรับเงิน</p>
        <p className="text-[12px] text-[#6b645c]">{formatDateTime(receipt.at)}</p>
        <p className="mt-0.5 font-mono text-[12px] tracking-wide text-[#6b645c]">
          เลขที่ {receiptNumber(receipt.saleId)}
        </p>
      </header>

      <div className="my-3">
        <Dash />
      </div>

      <ul className="grid gap-3">
        {receipt.items.map((item, index) => (
          <li key={`${item.name}-${index}`}>
            <p className="text-[14px] font-semibold leading-snug">{item.name}</p>
            <div className="mt-0.5 flex items-baseline justify-between gap-3 text-[12px]">
              <span className="tabular-nums text-[#6b645c]">
                {item.qty} x {formatBaht(item.price)}
              </span>
              <span className="font-medium tabular-nums">{formatBaht(item.price * item.qty)}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="my-3">
        <Dash />
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-semibold">ยอดรวมทั้งสิ้น</span>
        <span className="text-[20px] font-bold tabular-nums">{formatBaht(receipt.total)}</span>
      </div>
      <p className="mt-2 text-center text-[12px] text-[#6b645c]">ชำระด้วย {PAYMENT_LABELS[receipt.method]}</p>
      {receipt.method === "cash" && receipt.tendered != null ? (
        <p className="mt-1 text-center text-[12px] tabular-nums text-[#6b645c]">
          รับมา {formatBaht(receipt.tendered)} · ทอน {formatBaht(Math.max(0, receipt.tendered - receipt.total))}
        </p>
      ) : null}

      <div className="my-3">
        <Dash />
      </div>

      <p className="text-center text-[13px] font-semibold">ขอบคุณที่ใช้บริการ</p>
      <p className="mt-1 text-center text-[11px] tracking-[0.18em] text-[#6b645c]">GROSTOCK</p>
      <div className="mt-3">
        <Dash />
      </div>
    </article>
  );
}

export function ReceiptDialog({
  receipt,
  onClose,
}: {
  receipt: ReceiptData | null;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState<"share" | "download" | null>(null);
  if (!receipt) return null;

  async function pngFile() {
    const blob = await renderReceiptPng(receipt!);
    return new File([blob], `receipt-${receipt!.saleId}.png`, { type: "image/png" });
  }

  async function handleDownload() {
    setBusy("download");
    try {
      const file = await pngFile();
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("บันทึกใบเสร็จแล้ว");
    } catch (err) {
      toast.error(errorMessage(err, "ดาวน์โหลดใบเสร็จไม่สำเร็จ"));
    } finally {
      setBusy(null);
    }
  }

  async function handleShare() {
    setBusy("share");
    try {
      const file = await pngFile();
      const payload: ShareData = {
        title: `ใบเสร็จ ${receipt!.shopName}`,
        text: receiptText(receipt!),
        files: [file],
      };
      if (navigator.share && (!navigator.canShare || navigator.canShare(payload))) {
        await navigator.share(payload);
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: payload.title, text: payload.text });
        return;
      }
      await handleDownload();
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      toast.error(errorMessage(err, "แชร์ใบเสร็จไม่สำเร็จ"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden max-sm:overflow-hidden sm:max-w-sm sm:max-h-[90dvh] sm:overflow-hidden">
        <DialogHeader>
          <DialogTitle>ใบเสร็จรับเงิน</DialogTitle>
          <DialogDescription>เลื่อนดูสลิปได้ แล้วแชร์หรือบันทึกเป็นรูป</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 overflow-y-auto bg-[#efe6d9] py-4">
          <ReceiptSlip receipt={receipt} />
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button type="button" variant="outline" disabled={busy !== null} onClick={() => void handleShare()}>
            <Share2 className="size-4" />
            {busy === "share" ? "กำลังแชร์..." : "แชร์ใบเสร็จ"}
          </Button>
          <Button type="button" variant="outline" disabled={busy !== null} onClick={() => void handleDownload()}>
            <Download className="size-4" />
            {busy === "download" ? "กำลังบันทึก..." : "ดาวน์โหลดรูป"}
          </Button>
          <Button type="button" onClick={onClose}>
            ทำรายการต่อ
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
