import { useState, type FormEvent } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { BrandMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  GROK_PROVIDERS,
  authClient,
  authEnabled,
  signIn,
} from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { errorMessage } from "@/lib/utils";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const { user, isPending } = useCurrentUserState();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [socialId, setSocialId] = useState<string | null>(null);

  if (isPending) {
    return (
      <main className="grid min-h-dvh place-items-center bg-background px-6 text-foreground">
        <div className="flex flex-col items-center gap-3">
          <BrandMark className="size-12 rounded-lg" />
          <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
        </div>
      </main>
    );
  }

  if (user) return <Navigate to="/" />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!authEnabled) return;
    setSubmitting(true);
    try {
      if (mode === "signup") {
        if (name.trim().length < 2) throw new Error("กรุณากรอกชื่อร้านหรือชื่อผู้ใช้");
        if (password.length < 8) throw new Error("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร");
        const { error } = await authClient.signUp.email({
          email: email.trim(),
          password,
          name: name.trim(),
        });
        if (error) throw new Error(error.message ?? "สมัครสมาชิกไม่สำเร็จ");
      } else {
        const { error } = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (error) throw new Error(error.message ?? "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      }
      window.location.href = "/";
    } catch (err) {
      toast.error(errorMessage(err, mode === "signup" ? "สมัครสมาชิกไม่สำเร็จ" : "เข้าสู่ระบบไม่สำเร็จ"));
      setSubmitting(false);
    }
  }

  async function handleSocial(providerId: string) {
    setSocialId(providerId);
    try {
      await signIn(providerId, { callbackURL: "/", errorCallbackURL: "/login" });
    } catch (err) {
      toast.error(errorMessage(err, "เข้าสู่ระบบไม่สำเร็จ"));
      setSocialId(null);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandMark className="size-12 rounded-lg" />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">Grostock</h1>
          <p className="mt-1 text-sm text-muted-foreground">ระบบขายหน้าร้าน สำหรับมือถือและคอมพิวเตอร์</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          {!authEnabled ? (
            <p className="text-sm text-muted-foreground">ระบบเข้าสู่ระบบยังไม่เปิดใช้งาน</p>
          ) : (
            <>
              <div className="mb-4 grid grid-cols-2 rounded-md bg-muted p-1">
                <button
                  type="button"
                  className={`h-9 rounded-sm text-sm font-medium transition-colors ${
                    mode === "signin" ? "bg-card text-foreground shadow-[var(--shadow-card)]" : "text-muted-foreground"
                  }`}
                  onClick={() => setMode("signin")}
                >
                  เข้าสู่ระบบ
                </button>
                <button
                  type="button"
                  className={`h-9 rounded-sm text-sm font-medium transition-colors ${
                    mode === "signup" ? "bg-card text-foreground shadow-[var(--shadow-card)]" : "text-muted-foreground"
                  }`}
                  onClick={() => setMode("signup")}
                >
                  สมัครสมาชิก
                </button>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-3">
                {mode === "signup" ? (
                  <div className="grid gap-1.5">
                    <Label htmlFor="name">ชื่อร้าน / ชื่อผู้ใช้</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>
                ) : null}
                <div className="grid gap-1.5">
                  <Label htmlFor="email">อีเมล</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    inputMode="email"
                    required
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="password">รหัสผ่าน</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      required
                      minLength={mode === "signup" ? 8 : undefined}
                      className="pr-11"
                    />
                    <button
                      type="button"
                      className="absolute top-0 right-0 grid size-11 place-items-center text-muted-foreground"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {mode === "signup" ? (
                    <p className="text-xs text-muted-foreground">อย่างน้อย 8 ตัวอักษร</p>
                  ) : null}
                </div>
                <Button type="submit" className="mt-1 w-full" disabled={submitting}>
                  {submitting ? <LoaderCircle className="size-4 animate-spin" /> : null}
                  {submitting
                    ? "กำลังดำเนินการ..."
                    : mode === "signup"
                      ? "สร้างบัญชี"
                      : "เข้าสู่ระบบ"}
                </Button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <Separator className="flex-1" />
                <span className="text-xs text-muted-foreground">หรือ</span>
                <Separator className="flex-1" />
              </div>

              <div className="grid gap-2">
                {GROK_PROVIDERS.map((provider) => (
                  <Button
                    key={provider.providerId}
                    type="button"
                    variant="outline"
                    disabled={socialId !== null}
                    onClick={() => void handleSocial(provider.providerId)}
                  >
                    {socialId === provider.providerId ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : null}
                    ดำเนินการต่อด้วย {provider.label}
                  </Button>
                ))}
              </div>
            </>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          ข้อมูลสินค้าถูกเก็บแยกตามบัญชีของคุณ
        </p>
      </div>
    </main>
  );
}
