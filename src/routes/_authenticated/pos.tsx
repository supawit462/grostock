import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Banknote,
  Minus,
  Plus,
  QrCode,
  Search,
  ShoppingCart,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { ReceiptDialog } from "@/components/receipt-dialog";
import { ScannerView } from "@/components/scanner-view";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBarcodeWedge } from "@/lib/barcode-wedge";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { cartTotal, useCart } from "@/lib/cart";
import { formatBaht, formatStock } from "@/lib/format";
import { cacheProducts } from "@/lib/offline-catalog";
import { buildPromptPayPayload } from "@/lib/promptpay";
import { listProducts, lookupProduct, type Product } from "@/lib/products";
import type { ReceiptData } from "@/lib/receipt";
import { playPosCartOk, playPosNotFound, playPosOutOfStock, useScanSound } from "@/lib/scan-sound";
import { checkoutSale, TODAY_SALES_KEY, type PaymentMethod } from "@/lib/sales";
import { getShop } from "@/lib/shop";
import { cn, errorMessage } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/pos")({
  component: PosPage,
});

const METHODS: { id: PaymentMethod; label: string; icon: typeof Banknote }[] = [
  { id: "cash", label: "เงินสด", icon: Banknote },
  { id: "transfer", label: "โอนเงิน", icon: ArrowLeftRight },
  { id: "promptpay", label: "PromptPay", icon: QrCode },
];

function PosPage() {
  const queryClient = useQueryClient();
  const scanRef = useRef<HTMLInputElement>(null);
  const lines = useCart((s) => s.lines);
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const [query, setQuery] = useState("");
  const [payOpen, setPayOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const scanSound = useScanSound();

  const productsQuery = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const rows = await listProducts();
      cacheProducts(rows);
      return rows;
    },
  });

  const products = productsQuery.data ?? [];
  const stockById = useMemo(() => new Map(products.map((p) => [p.id, p.stock])), [products]);
  const total = cartTotal(lines);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) => p.name.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [products, query]);

  function focusScan() {
    requestAnimationFrame(() => scanRef.current?.focus());
  }

  useEffect(() => {
    focusScan();
  }, []);

  function addProduct(product: Product) {
    const err = add(product);
    if (err) {
      if (err.includes("สต็อก")) playPosOutOfStock();
      else playPosNotFound();
      toast.error(err);
      focusScan();
      return;
    }
    playPosCartOk();
    toast.success(`เพิ่ม ${product.name}`);
    setQuery("");
    focusScan();
  }

  async function addByCode(raw: string) {
    const barcode = raw.trim();
    if (!barcode) return;
    const local = products.find((p) => p.barcode === barcode);
    if (local) {
      addProduct(local);
      return;
    }
    try {
      const product = await lookupProduct({ data: { barcode } });
      if (!product) {
        playPosNotFound();
        toast.error("ไม่พบสินค้า");
        focusScan();
        return;
      }
      addProduct(product);
    } catch (err) {
      playPosNotFound();
      toast.error(errorMessage(err, "ค้นหาสินค้าไม่สำเร็จ"));
      focusScan();
    }
  }

  useBarcodeWedge(!payOpen && !clearOpen && !receipt, (code) => {
    void addByCode(code);
  });

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const code = query.trim();
    if (!code) {
      focusScan();
      return;
    }
    const exact = products.find((p) => p.barcode === code);
    if (exact) {
      addProduct(exact);
      return;
    }
    if (/^\d{4,}$/.test(code)) {
      void addByCode(code);
      return;
    }
    if (matches.length === 1) addProduct(matches[0]);
    else focusScan();
  }

  return (
    <div className="grid gap-5 pb-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">คิดเงิน</h1>
        <p className="text-sm text-muted-foreground">
          ยิงสแกนเนอร์ เปิดกล้อง หรือพิมพ์บาร์โค้ด แล้วกด Enter
        </p>
      </div>

      <form onSubmit={handleSearch} className="grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="pos-search" className="text-sm font-medium">
            ช่องสแกนบาร์โค้ด
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-pressed={scanSound.enabled}
            aria-label={scanSound.enabled ? "ปิดเสียงสแกน" : "เปิดเสียงสแกน"}
            onClick={scanSound.toggle}
          >
            {scanSound.enabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            {scanSound.enabled ? "เสียงเปิด" : "เสียงปิด"}
          </Button>
        </div>
        <div className="flex gap-2">
          <Input
            ref={scanRef}
            id="pos-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ยิงสแกนเนอร์ หรือพิมพ์บาร์โค้ด / ชื่อ"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="done"
          />
          <Button type="submit" variant="secondary" aria-label="ค้นหาสินค้า">
            <Search className="size-4" />
          </Button>
        </div>
      </form>

      <ScannerView debounceMs={900} onDetect={(code) => void addByCode(code)} />

      {matches.length > 0 ? (
        <ul className="grid gap-2">
          {matches.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => addProduct(product)}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-3 text-left"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{product.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">{product.barcode}</span>
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">{formatBaht(product.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <section className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium">ตะกร้า</h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={lines.length === 0}
            onClick={() => setClearOpen(true)}
          >
            เคลียร์ตะกร้า
          </Button>
        </div>

        {lines.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
              <ShoppingCart className="size-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">ยังไม่มีสินค้าในตะกร้า</p>
            </CardContent>
          </Card>
        ) : (
          <ul className="overflow-hidden rounded-xl border border-border bg-card">
            {lines.map((line) => {
              const stock = stockById.get(line.productId) ?? line.qty;
              return (
                <li key={line.productId} className="grid gap-2 border-b border-border px-3 py-3 last:border-b-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{line.name}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        ราคาต่อชิ้น {formatBaht(line.price)}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold tabular-nums">{formatBaht(line.price * line.qty)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-md border border-border">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="ลดจำนวน"
                        onClick={() => {
                          const err = setQty(line.productId, line.qty - 1, stock);
                          if (err) toast.error(err);
                        }}
                      >
                        <Minus className="size-4" />
                      </Button>
                      <span className="min-w-8 text-center text-sm tabular-nums">{formatStock(line.qty)}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="เพิ่มจำนวน"
                        onClick={() => {
                          const err = setQty(line.productId, line.qty + 1, stock);
                          if (err) toast.error(err);
                        }}
                      >
                        <Plus className="size-4" />
                      </Button>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="ml-auto text-destructive"
                      aria-label={`ลบ ${line.name}`}
                      onClick={() => remove(line.productId)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="sticky bottom-20 z-20 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)] sm:bottom-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">ยอดรวมสุทธิ</p>
            <p className="text-2xl font-semibold tabular-nums">{formatBaht(total)}</p>
          </div>
          <Button type="button" size="lg" disabled={lines.length === 0} onClick={() => setPayOpen(true)}>
            ชำระเงิน
          </Button>
        </div>
      </div>

      <PaymentDialog
        open={payOpen}
        total={total}
        onOpenChange={setPayOpen}
        onPaid={async (next) => {
          clear();
          setPayOpen(false);
          setReceipt(next);
          await queryClient.invalidateQueries({ queryKey: ["products"] });
          await queryClient.invalidateQueries({ queryKey: TODAY_SALES_KEY });
        }}
      />

      <ReceiptDialog
        receipt={receipt}
        onClose={() => {
          setReceipt(null);
          focusScan();
        }}
      />

      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>เคลียร์ตะกร้า?</AlertDialogTitle>
            <AlertDialogDescription>รายการในตะกร้าจะถูกลบทั้งหมด</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                clear();
                setClearOpen(false);
                focusScan();
              }}
            >
              เคลียร์ตะกร้า
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function PaymentDialog({
  open,
  total,
  onOpenChange,
  onPaid,
}: {
  open: boolean;
  total: number;
  onOpenChange: (open: boolean) => void;
  onPaid: (receipt: ReceiptData) => Promise<void>;
}) {
  const user = useCurrentUser();
  const lines = useCart((s) => s.lines);
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [tendered, setTendered] = useState("");
  const [qr, setQr] = useState<string | null>(null);

  const shopQuery = useQuery({
    queryKey: ["shop"],
    queryFn: () => getShop(),
    enabled: open,
  });

  const promptpayId = shopQuery.data?.promptpayId ?? "";
  const received = Number(tendered);
  const change = Number.isFinite(received) ? received - total : NaN;

  useEffect(() => {
    if (!open) return;
    setMethod("cash");
    setTendered(total > 0 ? String(total.toFixed(2)) : "");
    setQr(null);
  }, [open, total]);

  useEffect(() => {
    if (!open || method !== "promptpay" || !promptpayId || total <= 0) {
      setQr(null);
      return;
    }
    const payload = buildPromptPayPayload(promptpayId, total);
    if (!payload) {
      setQr(null);
      return;
    }
    let cancelled = false;
    void QRCode.toDataURL(payload, { margin: 1, width: 240, color: { dark: "#1c1917", light: "#fff8f0" } }).then(
      (url) => {
        if (!cancelled) setQr(url);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [open, method, promptpayId, total]);

  const checkoutMutation = useMutation({
    mutationFn: () =>
      checkoutSale({
        data: {
          paymentMethod: method,
          tendered: method === "cash" ? received : null,
          items: lines.map((line) => ({ productId: line.productId, qty: line.qty })),
        },
      }),
    onSuccess: async (sale) => {
      toast.success("ชำระเงินสำเร็จ และตัดสต็อกแล้ว");
      await onPaid({
        saleId: sale.id,
        shopName: shopQuery.data?.name?.trim() || user?.displayName?.trim() || "Grostock",
        at: sale.createdAt,
        method: sale.paymentMethod,
        tendered: sale.tendered,
        total: sale.total,
        items: lines.map((line) => ({ name: line.name, qty: line.qty, price: line.price })),
      });
    },
    onError: (err) => toast.error(errorMessage(err, "ชำระเงินไม่สำเร็จ")),
  });

  const cashBlocked = method === "cash" && (!Number.isFinite(received) || received < total);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ชำระเงิน</DialogTitle>
          <DialogDescription>เลือกวิธีรับชำระ แล้วยืนยันเพื่อตัดสต็อกและออกใบเสร็จ</DialogDescription>
        </DialogHeader>

        <p className="text-2xl font-semibold tabular-nums">{formatBaht(total)}</p>

        <div className="grid grid-cols-3 gap-2">
          {METHODS.map((item) => {
            const Icon = item.icon;
            const active = method === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMethod(item.id)}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-1 rounded-md border px-2 py-2 text-xs font-medium",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {method === "cash" ? (
          <div className="grid gap-1.5">
            <Label htmlFor="tendered">รับเงินมา</Label>
            <Input
              id="tendered"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={tendered}
              onChange={(e) => setTendered(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              เงินทอน{" "}
              <span className="font-medium text-foreground tabular-nums">
                {Number.isFinite(change) && change >= 0 ? formatBaht(change) : "—"}
              </span>
            </p>
          </div>
        ) : null}

        {method === "transfer" ? (
          <p className="text-sm text-muted-foreground">รับโอนแล้วจึงกดยืนยันการชำระเงิน</p>
        ) : null}

        {method === "promptpay" ? (
          <div className="grid justify-items-center gap-2">
            {promptpayId && qr ? (
              <>
                <img src={qr} alt="QR พร้อมเพย์" className="size-48 rounded-md border border-border bg-card" />
                <p className="text-xs text-muted-foreground">ให้ลูกค้าสแกนจ่าย {formatBaht(total)}</p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                ยังไม่ได้ตั้งเบอร์พร้อมเพย์ —{" "}
                <Link to="/profile" className="text-foreground underline-offset-4 hover:underline">
                  ไปที่โปรไฟล์ร้าน
                </Link>
              </p>
            )}
          </div>
        ) : null}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            ยกเลิก
          </Button>
          <Button
            type="button"
            disabled={checkoutMutation.isPending || lines.length === 0 || cashBlocked}
            onClick={() => checkoutMutation.mutate()}
          >
            {checkoutMutation.isPending ? "กำลังบันทึก..." : "ยืนยันการชำระเงิน"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
