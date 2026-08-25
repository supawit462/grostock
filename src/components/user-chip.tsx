import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { authEnabled, signOut } from "@/lib/auth/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { Button } from "@/components/ui/button";
import { clearCartStorage } from "@/lib/cart";
import { clearCachedProducts } from "@/lib/offline-catalog";

export function UserChip() {
  const user = useCurrentUser();
  const [signingOut, setSigningOut] = useState(false);
  if (!user) return null;

  const label = user.displayName ?? user.primaryEmail ?? "บัญชี";
  const initial = label.charAt(0).toUpperCase();

  async function handleSignOut() {
    setSigningOut(true);
    clearCachedProducts();
    clearCartStorage();
    try {
      await signOut("/login");
    } catch {
      setSigningOut(false);
      toast.error("ออกจากระบบไม่สำเร็จ กรุณาลองใหม่");
    }
  }

  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <Link
        to="/profile"
        aria-label="โปรไฟล์ร้านค้า"
        className="flex min-h-11 min-w-0 items-center gap-2 rounded-md px-1.5 hover:bg-muted"
      >
        {user.profileImageUrl ? (
          <img
            src={user.profileImageUrl}
            alt=""
            className="size-8 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-medium">
            {initial}
          </span>
        )}
        <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">{label}</span>
      </Link>
      {authEnabled && (
        <Button
          type="button"
          variant="outline"
          size="default"
          disabled={signingOut}
          aria-label={signingOut ? "กำลังออกจากระบบ" : "ออกจากระบบ"}
          onClick={() => void handleSignOut()}
        >
          <LogOut className="size-4" />
          <span className="sm:hidden">{signingOut ? "..." : "ออก"}</span>
          <span className="hidden sm:inline">{signingOut ? "กำลังออก..." : "ออกจากระบบ"}</span>
        </Button>
      )}
    </div>
  );
}
