import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductThumb({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <span
        className={cn(
          "grid shrink-0 place-items-center overflow-hidden border border-border bg-muted text-muted-foreground",
          className,
        )}
        aria-hidden="true"
      >
        <Package className="size-5" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={cn("shrink-0 overflow-hidden border border-border object-cover", className)}
    />
  );
}
