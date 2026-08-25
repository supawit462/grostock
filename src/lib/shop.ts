import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { normalizePromptPayId } from "@/lib/promptpay";

export type ShopProfile = {
  name: string | null;
  promptpayId: string | null;
};

const promptpaySchema = z
  .string()
  .trim()
  .max(20)
  .nullable()
  .optional()
  .refine((value) => {
    if (!value) return true;
    return Boolean(normalizePromptPayId(value));
  }, "กรุณากรอกเบอร์พร้อมเพย์ 10 หลัก หรือเลขบัตร 13 หลัก");

export const getShop = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ name: string; promptpay_id: string | null }>`
      select name, promptpay_id from shop_profiles
      where user_id = ${context.userId}
      limit 1
    `;
    return {
      name: rows[0]?.name ?? null,
      promptpayId: rows[0]?.promptpay_id ?? null,
    } satisfies ShopProfile;
  });

export const updateShop = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      name: z.string().trim().min(1, "กรุณากรอกชื่อร้าน").max(60, "ชื่อร้านยาวเกินไป"),
      promptpayId: promptpaySchema,
    }),
  )
  .handler(async ({ context, data }) => {
    const promptpayId = data.promptpayId ? normalizePromptPayId(data.promptpayId) : null;
    const sql = await getSql();
    const rows = await sql<{ name: string; promptpay_id: string | null }>`
      insert into shop_profiles (user_id, name, promptpay_id)
      values (${context.userId}, ${data.name}, ${promptpayId})
      on conflict (user_id) do update
        set name = excluded.name,
            promptpay_id = excluded.promptpay_id,
            updated_at = now()
      returning name, promptpay_id
    `;
    if (!rows[0]) throw new Error("ไม่สามารถบันทึกโปรไฟล์ร้านได้");
    return {
      name: rows[0].name,
      promptpayId: rows[0].promptpay_id ?? null,
    } satisfies ShopProfile;
  });
