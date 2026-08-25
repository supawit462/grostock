import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Category } from "@/lib/categories";

type CategoryDialogProps = {
  open: boolean;
  categories: Category[];
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (name: string) => void;
  onRename: (id: number, name: string) => void;
  onDelete: (id: number) => void;
};

export function CategoryDialog({
  open,
  categories,
  saving,
  onOpenChange,
  onCreate,
  onRename,
  onDelete,
}: CategoryDialogProps) {
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submitNew(event: FormEvent) {
    event.preventDefault();
    const next = name.trim();
    if (!next) {
      setError("กรุณากรอกชื่อหมวดหมู่");
      return;
    }
    setError(null);
    onCreate(next);
    setName("");
  }

  function submitRename(id: number) {
    const next = editName.trim();
    if (!next) {
      setError("กรุณากรอกชื่อหมวดหมู่");
      return;
    }
    setError(null);
    onRename(id, next);
    setEditingId(null);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) {
          setName("");
          setEditingId(null);
          setError(null);
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>หมวดหมู่สินค้า</DialogTitle>
          <DialogDescription>เพิ่ม แก้ไข หรือลบหมวดหมู่ที่ใช้จัดกลุ่มสินค้า</DialogDescription>
        </DialogHeader>

        <form onSubmit={submitNew} className="flex gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ชื่อหมวดหมู่ใหม่"
            autoComplete="off"
            aria-label="ชื่อหมวดหมู่ใหม่"
          />
          <Button type="submit" disabled={saving}>
            <Plus className="size-4" />
            เพิ่ม
          </Button>
        </form>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        {categories.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">ยังไม่มีหมวดหมู่</p>
        ) : (
          <ul className="grid gap-2">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2"
              >
                {editingId === category.id ? (
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoComplete="off"
                    aria-label="แก้ไขชื่อหมวดหมู่"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        submitRename(category.id);
                      }
                    }}
                  />
                ) : (
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{category.name}</p>
                    <p className="text-xs text-muted-foreground">{category.productCount} สินค้า</p>
                  </div>
                )}
                {editingId === category.id ? (
                  <Button type="button" size="sm" disabled={saving} onClick={() => submitRename(category.id)}>
                    บันทึก
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`แก้ไข ${category.name}`}
                    onClick={() => {
                      setEditingId(category.id);
                      setEditName(category.name);
                      setError(null);
                    }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-destructive"
                  disabled={saving}
                  aria-label={`ลบ ${category.name}`}
                  onClick={() => onDelete(category.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
