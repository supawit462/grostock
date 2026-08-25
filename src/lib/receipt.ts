import { formatBaht, formatDateTime, PAYMENT_LABELS } from "@/lib/format";
import type { PaymentMethod } from "@/lib/sales";

export type ReceiptLine = {
  name: string;
  qty: number;
  price: number;
};

export type ReceiptData = {
  saleId: number;
  shopName: string;
  at: string;
  method: PaymentMethod;
  tendered: number | null;
  total: number;
  items: ReceiptLine[];
};

export function receiptNumber(saleId: number): string {
  return String(saleId).padStart(6, "0");
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = "";
  for (const ch of text) {
    const next = current + ch;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
      continue;
    }
    if (current) lines.push(current);
    current = ch;
  }
  if (current) lines.push(current);
  return lines.length ? lines : [text];
}

function dashedLine(ctx: CanvasRenderingContext2D, y: number, left: number, right: number) {
  ctx.save();
  ctx.strokeStyle = "#c4b8aa";
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(right, y);
  ctx.stroke();
  ctx.restore();
}

export async function renderReceiptPng(receipt: ReceiptData): Promise<Blob> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      /* continue with fallback font */
    }
  }

  const width = 640;
  const pad = 36;
  const inner = width - pad * 2;
  const nameLine = 28;
  const canvas = document.createElement("canvas");
  const measure = canvas.getContext("2d");
  if (!measure) throw new Error("ไม่สามารถสร้างรูปใบเสร็จได้");
  measure.font = "600 22px Sarabun, sans-serif";

  let bodyHeight = 0;
  for (const item of receipt.items) {
    bodyHeight += wrap(measure, item.name, inner).length * nameLine + 36;
  }
  const extra = receipt.method === "cash" && receipt.tendered != null ? 70 : 0;
  const height = 280 + bodyHeight + extra + 180;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("ไม่สามารถสร้างรูปใบเสร็จได้");

  ctx.fillStyle = "#fffaf3";
  ctx.fillRect(0, 0, width, height);

  let y = 52;
  ctx.textAlign = "center";
  ctx.fillStyle = "#1c1917";
  ctx.font = "700 34px Sarabun, sans-serif";
  const shopLines = wrap(ctx, receipt.shopName || "Grostock", inner);
  for (const line of shopLines) {
    ctx.fillText(line, width / 2, y);
    y += 38;
  }
  ctx.font = "400 16px Sarabun, sans-serif";
  ctx.fillStyle = "#6b645c";
  ctx.fillText("ใบเสร็จรับเงิน", width / 2, y);
  y += 26;
  ctx.fillText(formatDateTime(receipt.at), width / 2, y);
  y += 24;
  ctx.font = "500 16px ui-monospace, SF Mono, monospace";
  ctx.fillText(`เลขที่ ${receiptNumber(receipt.saleId)}`, width / 2, y);
  y += 22;
  dashedLine(ctx, y, pad, width - pad);
  y += 30;

  ctx.textAlign = "left";
  for (const item of receipt.items) {
    ctx.fillStyle = "#1c1917";
    ctx.font = "600 22px Sarabun, sans-serif";
    const names = wrap(ctx, item.name, inner);
    names.forEach((line, i) => ctx.fillText(line, pad, y + i * nameLine));
    y += names.length * nameLine + 6;
    ctx.font = "400 16px Sarabun, sans-serif";
    ctx.fillStyle = "#6b645c";
    ctx.fillText(`${item.qty} x ${formatBaht(item.price)}`, pad, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#1c1917";
    ctx.font = "600 18px Sarabun, sans-serif";
    ctx.fillText(formatBaht(item.price * item.qty), width - pad, y);
    ctx.textAlign = "left";
    y += 32;
  }

  dashedLine(ctx, y, pad, width - pad);
  y += 36;
  ctx.font = "700 18px Sarabun, sans-serif";
  ctx.fillStyle = "#1c1917";
  ctx.fillText("ยอดรวมทั้งสิ้น", pad, y);
  ctx.textAlign = "right";
  ctx.font = "700 28px Sarabun, sans-serif";
  ctx.fillText(formatBaht(receipt.total), width - pad, y);
  ctx.textAlign = "center";
  y += 32;
  ctx.font = "400 16px Sarabun, sans-serif";
  ctx.fillStyle = "#6b645c";
  ctx.fillText(`ชำระด้วย ${PAYMENT_LABELS[receipt.method]}`, width / 2, y);
  if (receipt.method === "cash" && receipt.tendered != null) {
    y += 24;
    ctx.fillText(
      `รับมา ${formatBaht(receipt.tendered)}   ทอน ${formatBaht(Math.max(0, receipt.tendered - receipt.total))}`,
      width / 2,
      y,
    );
  }

  y += 28;
  dashedLine(ctx, y, pad, width - pad);
  y += 36;
  ctx.fillStyle = "#1c1917";
  ctx.font = "600 18px Sarabun, sans-serif";
  ctx.fillText("ขอบคุณที่ใช้บริการ", width / 2, y);
  y += 28;
  ctx.fillStyle = "#6b645c";
  ctx.font = "400 14px Sarabun, sans-serif";
  ctx.fillText("Grostock", width / 2, y);
  y += 22;
  dashedLine(ctx, y, pad, width - pad);

  return await new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("ไม่สามารถสร้างรูปใบเสร็จได้"));
    }, "image/png");
  });
}

export function receiptText(receipt: ReceiptData): string {
  const lines = [
    receipt.shopName || "Grostock",
    "ใบเสร็จรับเงิน",
    formatDateTime(receipt.at),
    `เลขที่ ${receiptNumber(receipt.saleId)}`,
    "--------------------------------",
    ...receipt.items.flatMap((item) => [
      item.name,
      `${item.qty} x ${formatBaht(item.price)}    ${formatBaht(item.price * item.qty)}`,
    ]),
    "--------------------------------",
    `ยอดรวมทั้งสิ้น ${formatBaht(receipt.total)}`,
    `ชำระด้วย ${PAYMENT_LABELS[receipt.method]}`,
  ];
  if (receipt.method === "cash" && receipt.tendered != null) {
    lines.push(`รับมา ${formatBaht(receipt.tendered)}`);
    lines.push(`เงินทอน ${formatBaht(Math.max(0, receipt.tendered - receipt.total))}`);
  }
  lines.push("--------------------------------", "ขอบคุณที่ใช้บริการ");
  return lines.join("\n");
}
