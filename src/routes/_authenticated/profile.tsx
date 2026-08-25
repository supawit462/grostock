import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { getShop, updateShop } from "@/lib/shop";
import { errorMessage } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [promptpayId, setPromptpayId] = useState("");

  const shopQuery = useQuery({
    queryKey: ["shop"],
    queryFn: () => getShop(),
  });

  useEffect(() => {
    if (!shopQuery.isSuccess) return;
    setName(shopQuery.data.name ?? user?.displayName ?? "");
    setPromptpayId(shopQuery.data.promptpayId ?? "");
  }, [shopQuery.isSuccess, shopQuery.data?.name, shopQuery.data?.promptpayId, user?.displayName]);

  const saveMutation = useMutation({
    mutationFn: () =>
      updateShop({
        data: { name: name.trim(), promptpayId: promptpayId.trim() || null },
      }),
    onSuccess: async (shop) => {
      queryClient.setQueryData(["shop"], shop);
      setName(shop.name ?? "");
      setPromptpayId(shop.promptpayId ?? "");
      toast.success("บันทึกโปรไฟล์ร้านแล้ว");
      await queryClient.invalidateQueries({ queryKey: ["shop"] });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("กรุณากรอกชื่อร้าน");
      return;
    }
    saveMutation.mutate();
  }

  return (
    <div className="mx-auto grid max-w-lg gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">โปรไฟล์ร้านค้า</h1>
        <p className="text-sm text-muted-foreground">ตั้งชื่อร้านและเบอร์พร้อมเพย์สำหรับคิดเงิน</p>
      </div>

      <Card>
        <CardContent className="pt-5">
          {shopQuery.isPending ? (
            <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
          ) : shopQuery.isError ? (
            <div className="grid gap-3">
              <p className="text-sm text-destructive">
                {errorMessage(shopQuery.error, "โหลดโปรไฟล์ไม่สำเร็จ")}
              </p>
              <Button type="button" variant="outline" onClick={() => void shopQuery.refetch()}>
                ลองใหม่
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="shop-name">ชื่อร้าน</Label>
                <Input
                  id="shop-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น ร้านใบชา"
                  autoComplete="organization"
                  maxLength={60}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="shop-promptpay">พร้อมเพย์ (ไม่บังคับ)</Label>
                <Input
                  id="shop-promptpay"
                  value={promptpayId}
                  onChange={(e) => setPromptpayId(e.target.value)}
                  placeholder="เบอร์ 10 หลัก หรือเลขบัตร 13 หลัก"
                  inputMode="numeric"
                  autoComplete="tel"
                />
              </div>
              {user?.primaryEmail ? (
                <p className="text-sm text-muted-foreground">บัญชี {user.primaryEmail}</p>
              ) : null}
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "กำลังบันทึก..." : "บันทึกโปรไฟล์"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-3 pt-5">
          <div>
            <p className="font-medium">สำรองข้อมูล</p>
            <p className="text-sm text-muted-foreground">สำรองอัตโนมัติทุก 12 ชั่วโมง และกู้คืนได้จากไฟล์</p>
          </div>
          <Button type="button" variant="outline" asChild>
            <Link to="/backup">จัดการไฟล์สำรอง</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
