import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  Minus,
  PackageOpen,
  Pencil,
  Plus,
  Search,
  Tags,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { CategoryDialog } from "@/components/category-dialog";
import { ProductDialog, type ProductDraft } from "@/components/product-dialog";
import { ProductThumb } from "@/components/product-thumb";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
  type Category,
} from "@/lib/categories";
import { formatBaht, formatStock } from "@/lib/format";
import { cacheProducts } from "@/lib/offline-catalog";
import {
  adjustStock,
  createProduct,
  deleteProduct,
  listProducts,
  seedSampleProducts,
  updateProduct,
  type Product,
} from "@/lib/products";
import { getShop } from "@/lib/shop";
import { cn, errorMessage, isUnauthorized } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/")({
  component: DashboardPage,
});

function DashboardPage() {
  const queryClient = useQueryClient();
  const user = useCurrentUser();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<number | "all">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const productsQuery = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const rows = await listProducts();
      cacheProducts(rows);
      return rows;
    },
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => listCategories(),
  });

  const shopQuery = useQuery({
    queryKey: ["shop"],
    queryFn: () => getShop(),
  });

  const products = productsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const shopName = shopQuery.data?.name?.trim() || user?.displayName || null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        (p.categoryName ?? "").toLowerCase().includes(q)
      );
    });
  }, [products, query, categoryFilter]);

  const stats = useMemo(() => {
    const out = products.filter((p) => p.stock === 0).length;
    return { count: products.length, out };
  }, [products]);

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["products"] }),
      queryClient.invalidateQueries({ queryKey: ["categories"] }),
    ]);
  };

  const saveMutation = useMutation({
    mutationFn: async (draft: ProductDraft) => {
      if (editing) {
        return updateProduct({ data: { id: editing.id, ...draft } });
      }
      return createProduct({ data: draft });
    },
    onSuccess: async () => {
      toast.success(editing ? "บันทึกสินค้าแล้ว" : "เพิ่มสินค้าแล้ว");
      setDialogOpen(false);
      setEditing(null);
      await invalidate();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const stockMutation = useMutation({
    mutationFn: (input: { id: number; delta: number }) => adjustStock({ data: input }),
    onSuccess: async () => {
      await invalidate();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteProduct({ data: { id } }),
    onSuccess: async () => {
      toast.success("ลบสินค้าแล้ว");
      setDeleting(null);
      await invalidate();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const createCategoryMutation = useMutation({
    mutationFn: (name: string) => createCategory({ data: { name } }),
    onSuccess: async () => {
      toast.success("เพิ่มหมวดหมู่แล้ว");
      await invalidate();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const renameCategoryMutation = useMutation({
    mutationFn: (input: { id: number; name: string }) => updateCategory({ data: input }),
    onSuccess: async () => {
      toast.success("บันทึกหมวดหมู่แล้ว");
      await invalidate();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: number) => deleteCategory({ data: { id } }),
    onSuccess: async () => {
      toast.success("ลบหมวดหมู่แล้ว");
      setDeletingCategory(null);
      setCategoryFilter("all");
      await invalidate();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const seedMutation = useMutation({
    mutationFn: () => seedSampleProducts(),
    onSuccess: async (inserted) => {
      toast.success(
        inserted.length ? `เพิ่มสินค้าตัวอย่าง ${inserted.length} รายการ` : "สินค้าตัวอย่างมีอยู่ในร้านแล้ว",
      );
      await invalidate();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const categoryBusy =
    createCategoryMutation.isPending ||
    renameCategoryMutation.isPending ||
    deleteCategoryMutation.isPending;

  if (productsQuery.isError && isUnauthorized(productsQuery.error)) {
    toast.error("กรุณาเข้าสู่ระบบอีกครั้ง");
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">คลังสินค้า</h1>
        <p className="text-sm text-muted-foreground">
          {shopName ? `${shopName} — ค้นหา เพิ่ม แก้ไข และปรับสต็อก` : "ค้นหา เพิ่ม แก้ไข และปรับสต็อกสินค้าในร้าน"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <Stat label="สินค้าทั้งหมด" value={formatStock(stats.count)} />
        <Stat label="หมดสต็อก" value={formatStock(stats.out)} warn={stats.out > 0} />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อสินค้าหรือบาร์โค้ด"
            className="pl-10"
            aria-label="ค้นหาสินค้า"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Button type="button" variant="outline" onClick={() => setCategoryOpen(true)}>
            <Tags className="size-4" />
            หมวดหมู่
          </Button>
          <Button
            type="button"
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="size-4" />
            เพิ่มสินค้า
          </Button>
        </div>
      </div>

      {categories.length > 0 ? (
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex w-max flex-nowrap gap-2">
            <FilterChip
              active={categoryFilter === "all"}
              onClick={() => setCategoryFilter("all")}
              label="ทั้งหมด"
            />
            {categories.map((category) => (
              <FilterChip
                key={category.id}
                active={categoryFilter === category.id}
                onClick={() => setCategoryFilter(category.id)}
                label={category.name}
              />
            ))}
          </div>
        </div>
      ) : null}

      {productsQuery.isPending ? (
        <ul className="product-list">
          <li><Skeleton className="h-64 rounded-xl" /></li>
          <li><Skeleton className="h-64 rounded-xl" /></li>
          <li className="hidden min-[768px]:block"><Skeleton className="h-64 rounded-xl" /></li>
          <li className="hidden min-[768px]:block"><Skeleton className="h-64 rounded-xl" /></li>
        </ul>
      ) : productsQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <TriangleAlert className="size-8 text-destructive" />
            <p className="text-sm text-muted-foreground">
              {errorMessage(productsQuery.error, "โหลดรายการสินค้าไม่สำเร็จ")}
            </p>
            <Button type="button" variant="outline" onClick={() => void productsQuery.refetch()}>
              ลองใหม่
            </Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
              <PackageOpen className="size-6" />
            </span>
            <div>
              <p className="font-medium">{query || categoryFilter !== "all" ? "ไม่พบสินค้าที่ค้นหา" : "ยังไม่มีสินค้าในร้าน"}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {query || categoryFilter !== "all"
                  ? "ลองเปลี่ยนคำค้นหา หรือเพิ่มสินค้าใหม่"
                  : "เริ่มจากเพิ่มสินค้าแรก หรือเติมรายการตัวอย่าง"}
              </p>
            </div>
            {!query && categoryFilter === "all" ? (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button type="button" onClick={() => setDialogOpen(true)}>
                  เพิ่มสินค้าแรก
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={seedMutation.isPending}
                  onClick={() => seedMutation.mutate()}
                >
                  {seedMutation.isPending ? "กำลังเติม..." : "เติมสินค้าตัวอย่าง"}
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <ul className="product-list">
          {filtered.map((product) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                busy={
                  (stockMutation.isPending && stockMutation.variables?.id === product.id) ||
                  (deleteMutation.isPending && deleting?.id === product.id)
                }
                onEdit={() => {
                  setEditing(product);
                  setDialogOpen(true);
                }}
                onDelete={() => setDeleting(product)}
                onAdjust={(delta) => stockMutation.mutate({ id: product.id, delta })}
              />
            </li>
          ))}
        </ul>
      )}

      <ProductDialog
        open={dialogOpen}
        product={editing}
        categories={categories}
        saving={saveMutation.isPending}
        isBarcodeTaken={(barcode) =>
          products.some(
            (p) => p.barcode === barcode && (!editing || p.id !== editing.id),
          )
        }
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        onSubmit={(draft) => saveMutation.mutate(draft)}
      />

      <CategoryDialog
        open={categoryOpen}
        categories={categories}
        saving={categoryBusy}
        onOpenChange={setCategoryOpen}
        onCreate={(name) => createCategoryMutation.mutate(name)}
        onRename={(id, name) => renameCategoryMutation.mutate({ id, name })}
        onDelete={(id) => {
          const found = categories.find((c) => c.id === id) ?? null;
          setDeletingCategory(found);
        }}
      />

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ลบสินค้านี้?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting
                ? `จะลบ “${deleting.name}” ออกจากคลังอย่างถาวร`
                : "สินค้านี้จะถูกลบออกจากคลัง"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:opacity-90"
              onClick={() => deleting && deleteMutation.mutate(deleting.id)}
            >
              ลบสินค้า
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(deletingCategory)}
        onOpenChange={(open) => !open && setDeletingCategory(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ลบหมวดหมู่นี้?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingCategory
                ? `จะลบหมวดหมู่ “${deletingCategory.name}” สินค้าในหมวดนี้จะกลายเป็นไม่ระบุหมวดหมู่`
                : "หมวดหมู่นี้จะถูกลบ"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:opacity-90"
              onClick={() => deletingCategory && deleteCategoryMutation.mutate(deletingCategory.id)}
            >
              ลบหมวดหมู่
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-9 shrink-0 whitespace-nowrap rounded-full border px-3 text-sm font-medium transition-colors duration-[var(--motion-quick)]",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}

function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-3 shadow-[var(--shadow-card)] sm:px-4 sm:py-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-1 text-base font-semibold tabular-nums sm:text-lg ${warn ? "text-warning-foreground" : ""}`}>
        {value}
      </p>
    </div>
  );
}

function ProductCard({
  product,
  busy,
  onEdit,
  onDelete,
  onAdjust,
}: {
  product: Product;
  busy: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onAdjust: (delta: number) => void;
}) {
  const stockTone =
    product.stock === 0 ? "danger" : product.stock <= 5 ? "warning" : "success";
  const stockLabel =
    product.stock === 0 ? "หมดสต็อก" : product.stock <= 5 ? "ใกล้หมด" : "มีของ";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
      <button
        type="button"
        className="flex flex-1 flex-col text-left"
        onClick={onEdit}
        aria-label={`แก้ไข ${product.name}`}
      >
        <ProductThumb
          src={product.imageUrl}
          alt=""
          className="aspect-[4/3] h-auto w-full rounded-none border-0 border-b border-border"
        />
        <div className="grid flex-1 gap-2 p-4 pb-3">
          <div className="flex items-start justify-between gap-3">
            <h2 className="line-clamp-2 min-w-0 text-base font-semibold leading-snug">{product.name}</h2>
            <p className="shrink-0 text-base font-semibold tabular-nums">{formatBaht(product.price)}</p>
          </div>
          {product.categoryName ? (
            <Badge variant="default" className="w-fit">
              {product.categoryName}
            </Badge>
          ) : null}
          <Badge variant={stockTone} className="w-fit">
            สต็อก {formatStock(product.stock)} · {stockLabel}
          </Badge>
        </div>
      </button>

      <div className="mt-auto flex items-center gap-2 px-3 pb-3">
        <div className="flex items-center rounded-md border border-border bg-background">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={busy || product.stock <= 0}
            aria-label="ลดสต็อก"
            onClick={() => onAdjust(-1)}
          >
            <Minus className="size-4" />
          </Button>
          <span className="min-w-10 text-center text-sm font-medium tabular-nums">
            {formatStock(product.stock)}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={busy}
            aria-label="เพิ่มสต็อก"
            onClick={() => onAdjust(1)}
          >
            <Plus className="size-4" />
          </Button>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <Button type="button" variant="outline" size="icon" aria-label="แก้ไข" onClick={onEdit}>
            <Pencil className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-destructive"
            aria-label="ลบ"
            onClick={onDelete}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
