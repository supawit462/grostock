import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from "@/lib/sample-products";

export type Product = {
  id: number;
  name: string;
  price: number;
  barcode: string;
  stock: number;
  categoryId: number | null;
  categoryName: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

type ProductRow = {
  id: number;
  name: string;
  price: string | number;
  barcode: string;
  stock: number;
  category_id: number | null;
  category_name: string | null;
  image_url: string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

const imageUrlSchema = z
  .string()
  .max(400000, "ไฟล์รูปใหญ่เกินไป")
  .nullable()
  .optional()
  .refine(
    (value) => value == null || value === "" || value.startsWith("data:image/"),
    "รูปภาพไม่ถูกต้อง",
  );

const productInput = z.object({
  name: z.string().trim().min(1, "กรุณากรอกชื่อสินค้า"),
  price: z.number().nonnegative("ราคาต้องไม่ติดลบ"),
  barcode: z.string().trim().min(1, "กรุณากรอกบาร์โค้ด"),
  stock: z.number().int("จำนวนสต็อกต้องเป็นจำนวนเต็ม").nonnegative("สต็อกต้องไม่ติดลบ"),
  categoryId: z.number().int().positive().nullable().optional(),
  imageUrl: imageUrlSchema,
});

function asIso(value: Date | string): string {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function mapProduct(row: ProductRow): Product {
  return {
    id: Number(row.id),
    name: row.name,
    price: Number(row.price),
    barcode: row.barcode,
    stock: Number(row.stock),
    categoryId: row.category_id == null ? null : Number(row.category_id),
    categoryName: row.category_name ?? null,
    imageUrl: row.image_url || null,
    createdAt: asIso(row.created_at),
    updatedAt: asIso(row.updated_at),
  };
}

function normalizeImage(value: string | null | undefined): string | null {
  if (!value) return null;
  return value;
}

async function findByBarcode(userId: string, barcode: string, exceptId?: number) {
  const sql = await getSql();
  if (exceptId != null) {
    return sql<{ id: number }>`
      select id from products
      where user_id = ${userId} and barcode = ${barcode} and id <> ${exceptId}
      limit 1
    `;
  }
  return sql<{ id: number }>`
    select id from products
    where user_id = ${userId} and barcode = ${barcode}
    limit 1
  `;
}

async function assertCategory(userId: string, categoryId: number | null | undefined) {
  if (categoryId == null) return null;
  const sql = await getSql();
  const rows = await sql<{ id: number }>`
    select id from categories
    where id = ${categoryId} and user_id = ${userId}
    limit 1
  `;
  if (!rows[0]) throw new Error("ไม่พบหมวดหมู่");
  return categoryId;
}

async function selectProduct(userId: string, id: number) {
  const sql = await getSql();
  return sql<ProductRow>`
    select p.id, p.name, p.price, p.barcode, p.stock, p.image_url, p.category_id,
           p.created_at, p.updated_at, c.name as category_name
    from products p
    left join categories c on c.id = p.category_id
    where p.user_id = ${userId} and p.id = ${id}
    limit 1
  `;
}

export const listProducts = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<ProductRow>`
      select p.id, p.name, p.price, p.barcode, p.stock, p.image_url, p.category_id,
             p.created_at, p.updated_at, c.name as category_name
      from products p
      left join categories c on c.id = p.category_id
      where p.user_id = ${context.userId}
      order by p.name asc
    `;
    return rows.map(mapProduct);
  });

export const lookupProduct = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ barcode: z.string().trim().min(1) }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<ProductRow>`
      select p.id, p.name, p.price, p.barcode, p.stock, p.image_url, p.category_id,
             p.created_at, p.updated_at, c.name as category_name
      from products p
      left join categories c on c.id = p.category_id
      where p.user_id = ${context.userId} and p.barcode = ${data.barcode}
      limit 1
    `;
    return rows[0] ? mapProduct(rows[0]) : null;
  });

export const createProduct = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(productInput)
  .handler(async ({ context, data }) => {
    const taken = await findByBarcode(context.userId, data.barcode);
    if (taken.length) throw new Error("บาร์โค้ดนี้มีอยู่ในร้านแล้ว");
    const categoryId = await assertCategory(context.userId, data.categoryId);
    const imageUrl = normalizeImage(data.imageUrl);
    const sql = await getSql();
    const inserted = await sql<{ id: number }>`
      insert into products (user_id, name, price, barcode, stock, category_id, image_url)
      values (
        ${context.userId},
        ${data.name},
        ${data.price},
        ${data.barcode},
        ${data.stock},
        ${categoryId},
        ${imageUrl}
      )
      returning id
    `;
    if (!inserted[0]) throw new Error("ไม่สามารถเพิ่มสินค้าได้");
    const rows = await selectProduct(context.userId, inserted[0].id);
    if (!rows[0]) throw new Error("ไม่สามารถเพิ่มสินค้าได้");
    return mapProduct(rows[0]);
  });

export const updateProduct = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(productInput.extend({ id: z.number().int().positive() }))
  .handler(async ({ context, data }) => {
    const taken = await findByBarcode(context.userId, data.barcode, data.id);
    if (taken.length) throw new Error("บาร์โค้ดนี้มีอยู่ในร้านแล้ว");
    const categoryId = await assertCategory(context.userId, data.categoryId);
    const imageUrl = normalizeImage(data.imageUrl);
    const sql = await getSql();
    const updated = await sql<{ id: number }>`
      update products
      set name = ${data.name},
          price = ${data.price},
          barcode = ${data.barcode},
          stock = ${data.stock},
          category_id = ${categoryId},
          image_url = ${imageUrl},
          updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
      returning id
    `;
    if (!updated[0]) throw new Error("ไม่พบสินค้าที่ต้องการแก้ไข");
    const rows = await selectProduct(context.userId, updated[0].id);
    if (!rows[0]) throw new Error("ไม่พบสินค้าที่ต้องการแก้ไข");
    return mapProduct(rows[0]);
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<{ id: number }>`
      delete from products
      where id = ${data.id} and user_id = ${context.userId}
      returning id
    `;
    if (!rows[0]) throw new Error("ไม่พบสินค้าที่ต้องการลบ");
    return { ok: true as const };
  });

export const adjustStock = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      id: z.number().int().positive(),
      delta: z.number().int(),
    }),
  )
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const updated = await sql<{ id: number }>`
      update products
      set stock = greatest(stock + ${data.delta}, 0),
          updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
      returning id
    `;
    if (!updated[0]) throw new Error("ไม่พบสินค้า");
    const rows = await selectProduct(context.userId, updated[0].id);
    if (!rows[0]) throw new Error("ไม่พบสินค้า");
    return mapProduct(rows[0]);
  });

export const seedSampleProducts = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const categoryIds = new Map<string, number>();
    for (const name of SAMPLE_CATEGORIES) {
      const existing = await sql<{ id: number }>`
        select id from categories
        where user_id = ${context.userId} and lower(name) = ${name.toLowerCase()}
        limit 1
      `;
      if (existing[0]) {
        categoryIds.set(name, Number(existing[0].id));
        continue;
      }
      const created = await sql<{ id: number }>`
        insert into categories (user_id, name)
        values (${context.userId}, ${name})
        returning id
      `;
      if (created[0]) categoryIds.set(name, Number(created[0].id));
    }

    const inserted: Product[] = [];
    for (const item of SAMPLE_PRODUCTS) {
      const categoryId = categoryIds.get(item.category) ?? null;
      const rows = await sql<{ id: number }>`
        insert into products (user_id, name, price, barcode, stock, category_id)
        values (
          ${context.userId},
          ${item.name},
          ${item.price},
          ${item.barcode},
          ${item.stock},
          ${categoryId}
        )
        on conflict (user_id, barcode) do nothing
        returning id
      `;
      if (rows[0]) {
        const product = await selectProduct(context.userId, rows[0].id);
        if (product[0]) inserted.push(mapProduct(product[0]));
      }
    }
    return inserted;
  });
