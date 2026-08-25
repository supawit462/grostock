import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

export type Category = {
  id: number;
  name: string;
  productCount: number;
};

type CategoryRow = {
  id: number;
  name: string;
  product_count: number | string;
};

const nameInput = z.string().trim().min(1, "กรุณากรอกชื่อหมวดหมู่").max(40, "ชื่อหมวดหมู่ยาวเกินไป");

function mapCategory(row: CategoryRow): Category {
  return {
    id: Number(row.id),
    name: row.name,
    productCount: Number(row.product_count),
  };
}

async function findByName(userId: string, name: string, exceptId?: number) {
  const sql = await getSql();
  const needle = name.trim().toLowerCase();
  if (exceptId != null) {
    return sql<{ id: number }>`
      select id from categories
      where user_id = ${userId} and lower(name) = ${needle} and id <> ${exceptId}
      limit 1
    `;
  }
  return sql<{ id: number }>`
    select id from categories
    where user_id = ${userId} and lower(name) = ${needle}
    limit 1
  `;
}

export const listCategories = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<CategoryRow>`
      select c.id, c.name,
             (select count(*)::int from products p where p.category_id = c.id) as product_count
      from categories c
      where c.user_id = ${context.userId}
      order by c.name asc
    `;
    return rows.map(mapCategory);
  });

export const createCategory = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ name: nameInput }))
  .handler(async ({ context, data }) => {
    const taken = await findByName(context.userId, data.name);
    if (taken.length) throw new Error("มีหมวดหมู่นี้อยู่แล้ว");
    const sql = await getSql();
    const rows = await sql<CategoryRow>`
      insert into categories (user_id, name)
      values (${context.userId}, ${data.name})
      returning id, name, 0 as product_count
    `;
    if (!rows[0]) throw new Error("ไม่สามารถเพิ่มหมวดหมู่ได้");
    return mapCategory(rows[0]);
  });

export const updateCategory = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.number().int().positive(), name: nameInput }))
  .handler(async ({ context, data }) => {
    const taken = await findByName(context.userId, data.name, data.id);
    if (taken.length) throw new Error("มีหมวดหมู่นี้อยู่แล้ว");
    const sql = await getSql();
    const rows = await sql<CategoryRow>`
      update categories
      set name = ${data.name}, updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
      returning id, name,
        (select count(*)::int from products p where p.category_id = categories.id) as product_count
    `;
    if (!rows[0]) throw new Error("ไม่พบหมวดหมู่ที่ต้องการแก้ไข");
    return mapCategory(rows[0]);
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<{ id: number }>`
      delete from categories
      where id = ${data.id} and user_id = ${context.userId}
      returning id
    `;
    if (!rows[0]) throw new Error("ไม่พบหมวดหมู่ที่ต้องการลบ");
    return { ok: true as const };
  });
