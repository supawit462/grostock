import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CloudOff, PackageSearch, Search, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { ProductThumb } from "@/components/product-thumb";
import { ScannerView } from "@/components/scanner-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatBaht, formatStock } from "@/lib/format";
import {
  cacheProducts,
  findCachedByBarcode,
  getCachedProducts,
  upsertCachedProduct,
} from "@/lib/offline-catalog";
import { listProducts, lookupProduct, type Product } from "@/lib/products";
import { errorMessage, isUnauthorized } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/scan")({
  component: ScanPage,
});

type LookupState =
  | { status: "idle" }
  | { status: "loading"; barcode: string }
  | { status: "found"; product: Product; source: "network" | "cache"; barcode: string }
  | { status: "missing"; barcode: string; offline: boolean }
  | { status: "error"; message: string; barcode: string };

function ScanPage() {
  const [online, setOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [manual, setManual] = useState("");
  const [lookup, setLookup] = useState<LookupState>({ status: "idle" });

  useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const rows = await listProducts();
      cacheProducts(rows);
      return rows;
    },
  });

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  async function runLookup(raw: string) {
    const barcode = raw.trim();
    if (!barcode) return;
    setLookup({ status: "loading", barcode });
    const cached = findCachedByBarcode(barcode);

    try {
      const product = await lookupProduct({ data: { barcode } });
      if (product) {
        upsertCachedProduct(product);
        setLookup({ status: "found", product, source: "network", barcode });
        return;
      }
      setLookup({ status: "missing", barcode, offline: false });
    } catch (err) {
      if (isUnauthorized(err)) {
        toast.error("กรุณาเข้าสู่ระบบอีกครั้ง");
        setLookup({ status: "error", message: errorMessage(err), barcode });
        return;
      }
      if (cached) {
        setLookup({ status: "found", product: cached, source: "cache", barcode });
        return;
      }
      const catalog = getCachedProducts();
      if (catalog.length === 0) {
        setLookup({
          status: "error",
          message: "ออฟไลน์อยู่ และยังไม่มีข้อมูลสินค้าที่เคยโหลดไว้",
          barcode,
        });
        return;
      }
      setLookup({ status: "missing", barcode, offline: true });
    }
  }

  function handleManual(event: FormEvent) {
    event.preventDefault();
    void runLookup(manual);
  }

  return (
    <div className="mx-auto grid max-w-lg gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">สแกนสินค้า</h1>
        <p className="text-sm text-muted-foreground">
          ดูชื่อ ราคา และสต็อกจากบาร์โค้ด — หน้านี้ดูได้อย่างเดียว ไม่ตัดสต็อก
        </p>
      </div>

      {!online ? (
        <div className="flex items-center gap-2 rounded-md border border-border bg-muted px-3 py-2 text-sm text-muted-foreground">
          <WifiOff className="size-4 shrink-0" />
          โหมดออฟไลน์ — แสดงสินค้าที่เคยโหลดไว้
        </div>
      ) : null}

      <ScannerView onDetect={(code) => void runLookup(code)} />

      <form onSubmit={handleManual} className="grid gap-2">
        <label htmlFor="manual-barcode" className="text-sm font-medium">
          หรือกรอกบาร์โค้ด
        </label>
        <div className="flex gap-2">
          <Input
            id="manual-barcode"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            placeholder="ยิงสแกนเนอร์ หรือพิมพ์รหัส"
            autoComplete="off"
            autoCapitalize="off"
          />
          <Button type="submit" variant="secondary" aria-label="ค้นหาบาร์โค้ด">
            <Search className="size-4" />
          </Button>
        </div>
      </form>

      <ResultPanel state={lookup} />
    </div>
  );
}

function ResultPanel({ state }: { state: LookupState }) {
  if (state.status === "idle") {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
          <PackageSearch className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">สแกนหรือกรอกบาร์โค้ดเพื่อดูข้อมูลสินค้า</p>
        </CardContent>
      </Card>
    );
  }

  if (state.status === "loading") {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          กำลังค้นหา {state.barcode}...
        </CardContent>
      </Card>
    );
  }

  if (state.status === "error") {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-sm text-destructive">{state.message}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{state.barcode}</p>
        </CardContent>
      </Card>
    );
  }

  if (state.status === "missing") {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="font-medium">ไม่พบสินค้า</p>
          <p className="mt-1 font-mono text-sm text-muted-foreground">{state.barcode}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {state.offline
              ? "ไม่มีรายการนี้ในคลังที่บันทึกไว้บนเครื่อง"
              : "ยังไม่มีบาร์โค้ดนี้ในคลังสินค้า"}
          </p>
        </CardContent>
      </Card>
    );
  }

  const { product, source } = state;
  const stockTone = product.stock === 0 ? "danger" : product.stock <= 5 ? "warning" : "success";

  return (
    <Card>
      <CardContent className="grid gap-4 pt-5">
        <div className="flex items-start gap-3">
          <ProductThumb
            src={product.imageUrl}
            alt={product.name}
            className="size-20 rounded-md"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">สินค้าที่พบ</p>
                <h2 className="mt-1 text-xl font-semibold leading-snug">{product.name}</h2>
              </div>
              {source === "cache" ? (
                <Badge variant="warning">
                  <CloudOff className="mr-1 size-3" />
                  จากเครื่อง
                </Badge>
              ) : null}
            </div>
            <p className="mt-2">
              <Badge variant="default">{product.categoryName ?? "ไม่ระบุหมวดหมู่"}</Badge>
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-md bg-muted px-3 py-3">
            <dt className="text-xs text-muted-foreground">ราคา</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums">{formatBaht(product.price)}</dd>
          </div>
          <div className="rounded-md bg-muted px-3 py-3">
            <dt className="text-xs text-muted-foreground">สต็อกปัจจุบัน</dt>
            <dd className="mt-1 flex items-center gap-2 text-lg font-semibold tabular-nums">
              {formatStock(product.stock)}
              <Badge variant={stockTone}>
                {product.stock === 0 ? "หมด" : product.stock <= 5 ? "ใกล้หมด" : "มีของ"}
              </Badge>
            </dd>
          </div>
        </dl>
        <p className="font-mono text-xs text-muted-foreground">บาร์โค้ด {product.barcode}</p>
      </CardContent>
    </Card>
  );
}
