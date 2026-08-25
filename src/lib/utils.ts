import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function errorMessage(err: unknown, fallback = "เกิดข้อผิดพลาด กรุณาลองใหม่"): string {
  if (err instanceof Error && err.message) {
    if (err.message === "Unauthorized") return "กรุณาเข้าสู่ระบบอีกครั้ง";
    return err.message;
  }
  if (typeof err === "string" && err.trim()) return err;
  return fallback;
}

export function isUnauthorized(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { message?: string; status?: number };
  return e.message === "Unauthorized" || e.status === 401;
}
