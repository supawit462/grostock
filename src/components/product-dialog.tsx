import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { ProductThumb } from "@/components/product-thumb";
import { ScannerView } from "@/components/scanner-view";
import { Button } from "@/components/ui/button";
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
import type { Category } from "@/lib/categories";
import { readProductImage } from "@/lib/product-image";
import type { Product } from "@/lib/products";
import { playCatalogDuplicate, playCatalogFilled, unlockScanSound } from "@/lib/scan-sound";

export type ProductDraft = {
  name: string;
  price: number;
  barcode: string;
  stock: number;
  categoryId: number | null;
  imageUrl: string | null;
};

type ProductDialogProps = {
  open: boolean;
  product: Product | null;
  categories: Category[];
  saving: boolean;
  isBarcodeTaken: (barcode: string) => boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (draft: ProductDraft) => void;
};

const emptyDraft = {
  name: "",
  price: "",
  barcode: "",
  stock: "0",
  categoryId: "",
  imageUrl: null as string | null,
};

const selectClass =
  "flex h-11 w-full rounded-md border border-input bg-card px-3 text-base text-foreground shadow-[var(--shadow-card)] outline-none transition-[border-color,box-shadow] duration-[var(--motion-quick)] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50";

export function ProductDialog({
  open,
  product,
  categories,
  saving,
  isBarcodeTaken,
  onOpenChange,
  onSubmit,
}: ProductDialogProps) {
  const [draft, setDraft] = useState(emptyDraft);
  const [error, setError] = useState<string | null>(null);
  const [readingImage, setReadingImage] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const isEdit = Boolean(product);

  function applyScannedBarcode(raw: string) {
    const barcode = raw.trim();
    if (!barcode) return;
    unlockScanSound();
    setDraft((d) => ({ ...d, barcode }));
    if (isBarcodeTaken(barcode)) {
      playCatalogDuplicate();
      setError("บาร์โค้ดนี้ถูกใช้งานแล้ว");
      return;
    }
    playCatalogFilled();
    setError(null);
    toast.success("กรอกบาร์โค้ดแล้ว");
    requestAnimationFrame(() => nameRef.current?.focus());
  }

  function handleBarcodeKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    applyScannedBarcode(event.currentTarget.value);
  }

  useEffect(() => {
    if (!open) return;
    setError(null);
    setReadingImage(false);
    if (product) {
      setDraft({
        name: product.name,
        price: String(product.price),
        barcode: product.barcode,
        stock: String(product.stock),
        categoryId: product.categoryId ? String(product.categoryId) : "",
        imageUrl: product.imageUrl,
      });
    } else {
      setDraft(emptyDraft);
    }
  }, [open, product]);

  async function handleImage(file: File | undefined) {
    if (!file) return;
    setReadingImage(true);
    setError(null);
    try {
      const imageUrl = await readProductImage(file);
      setDraft((d) => ({ ...d, imageUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดรูปไม่สำเร็จ");
    } finally {
      setReadingImage(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const name = draft.name.trim();
    const barcode = draft.barcode.trim();
    const price = Number(draft.price);
    const stock = Number(draft.stock);
    const categoryId = draft.categoryId ? Number(draft.categoryId) : null;
    if (!name) {
      setError("กรุณากรอกชื่อสินค้า");
      return;
    }
    if (!barcode) {
      setError("กรุณากรอกบาร์โค้ด");
      return;
    }
    if (isBarcodeTaken(barcode)) {
      setError("บาร์โค้ดนี้ถูกใช้งานแล้ว");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError("กรุณากรอกราคาที่ถูกต้อง");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setError("จำนวนสต็อกต้องเป็นจำนวนเต็มที่ไม่ติดลบ");
      return;
    }
    setError(null);
    onSubmit({
      name,
      barcode,
      price,
      stock,
      categoryId: Number.isInteger(categoryId) ? categoryId : null,
      imageUrl: draft.imageUrl,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}</DialogTitle>
            <DialogDescription>
              {isEdit ? "ปรับรายละเอียดสินค้าในคลังของคุณ" : "กรอกชื่อ ราคา บาร์โค้ด หมวดหมู่ และจำนวนสต็อก"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3">
            <div className="flex items-center gap-3">
              <ProductThumb
                src={draft.imageUrl}
                alt=""
                className="size-16 rounded-md"
              />
              <div className="grid min-w-0 flex-1 gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => void handleImage(e.target.files?.[0])}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={readingImage}
                  onClick={() => fileRef.current?.click()}
                >
                  <ImagePlus className="size-4" />
                  {readingImage ? "กำลังย่อรูป..." : draft.imageUrl ? "เปลี่ยนรูป" : "อัปโหลดรูป"}
                </Button>
                {draft.imageUrl ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="justify-start text-destructive"
                    onClick={() => setDraft((d) => ({ ...d, imageUrl: null }))}
                  >
                    <X className="size-4" />
                    ลบรูป
                  </Button>
                ) : null}
              </div>
            </div>

            <Field label="ชื่อสินค้า" htmlFor="product-name">
              <Input
                ref={nameRef}
                id="product-name"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                placeholder="เช่น น้ำดื่ม 600 มล."
                autoComplete="off"
              />
            </Field>
            <Field label="บาร์โค้ด" htmlFor="product-barcode">
              <Input
                id="product-barcode"
                value={draft.barcode}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, barcode: e.target.value }));
                  setError(null);
                }}
                onKeyDown={handleBarcodeKeyDown}
                onBlur={() => {
                  const barcode = draft.barcode.trim();
                  if (barcode && isBarcodeTaken(barcode)) {
                    setError("บาร์โค้ดนี้ถูกใช้งานแล้ว");
                  }
                }}
                placeholder="สแกนหรือพิมพ์บาร์โค้ด"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
            </Field>
            {open ? (
              <ScannerView
                compact
                stopOnDetect
                debounceMs={1200}
                startLabel="สแกนบาร์โค้ด"
                onDetect={applyScannedBarcode}
              />
            ) : null}
            <Field label="หมวดหมู่" htmlFor="product-category">
              <select
                id="product-category"
                className={selectClass}
                value={draft.categoryId}
                onChange={(e) => setDraft((d) => ({ ...d, categoryId: e.target.value }))}
              >
                <option value="">ไม่ระบุหมวดหมู่</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="ราคา (บาท)" htmlFor="product-price">
                <Input
                  id="product-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={draft.price}
                  onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
                  placeholder="0.00"
                />
              </Field>
              <Field label="จำนวนสต็อก" htmlFor="product-stock">
                <Input
                  id="product-stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={draft.stock}
                  onChange={(e) => setDraft((d) => ({ ...d, stock: e.target.value }))}
                  placeholder="0"
                />
              </Field>
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" disabled={saving || readingImage}>
              {saving ? "กำลังบันทึก..." : isEdit ? "บันทึกการแก้ไข" : "เพิ่มสินค้า"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}
