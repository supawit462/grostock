import { Link } from "@tanstack/react-router";
import { Boxes } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-9 place-items-center rounded-md bg-primary text-primary-foreground",
        className,
      )}
      aria-hidden="true"
    >
      <Boxes className="size-4" strokeWidth={2} />
    </span>
  );
}

export function BrandWordmark({
  shopName,
  className,
}: {
  shopName?: string | null;
  className?: string;
}) {
  const title = shopName?.trim() || "Grostock";
  return (
    <Link to="/" className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <BrandMark />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-base font-semibold tracking-tight">{title}</span>
        <span className="hidden text-xs text-muted-foreground sm:inline">ระบบขายหน้าร้าน</span>
      </span>
    </Link>
  );
}
