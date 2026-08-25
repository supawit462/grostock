import { useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart3, LayoutGrid, ScanLine, ShoppingCart } from "lucide-react";
import { BrandWordmark } from "@/components/brand";
import { AutoBackup } from "@/components/auto-backup";
import { UserChip } from "@/components/user-chip";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { getShop } from "@/lib/shop";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "สินค้า", icon: LayoutGrid },
  { to: "/pos", label: "คิดเงิน", icon: ShoppingCart },
  { to: "/summary", label: "ยอดขาย", icon: BarChart3 },
  { to: "/scan", label: "สแกน", icon: ScanLine },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const user = useCurrentUser();
  const shopQuery = useQuery({
    queryKey: ["shop"],
    queryFn: () => getShop(),
  });
  const shopName = shopQuery.data?.name?.trim() || user?.displayName || null;

  useEffect(() => {
    document.title = shopName || "Grostock";
    return () => {
      document.title = "Grostock";
    };
  }, [shopName]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <AutoBackup />
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-6">
            <BrandWordmark shopName={shopName} />
            <nav className="hidden sm:block" aria-label="เมนูหลัก">
              <ul className="flex items-center gap-1">
                {NAV.map((item) => {
                  const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors duration-[var(--motion-quick)]",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <Icon className="size-4" />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
          <UserChip />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-28 sm:px-6 sm:pt-8 sm:pb-10">
        {children}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] sm:hidden"
        aria-label="เมนูหลัก"
      >
        <ul className="grid grid-cols-4">
          {NAV.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors duration-[var(--motion-quick)]",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-5" strokeWidth={active ? 2.2 : 1.8} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export function AppShellSkeleton() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center px-4 sm:px-6">
          <BrandWordmark />
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 pt-6 sm:px-6 sm:pt-8">
        <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
        </div>
      </main>
    </div>
  );
}
