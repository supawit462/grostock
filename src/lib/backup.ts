import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

export const BACKUPS_KEY = ["backups"] as const;
const KEEP = 14;
const AUTO_EVERY_MS = 12 * 60 * 60 * 1000;

export type BackupMeta = {
  id: number;
  source: "auto" | "manual";
  bytes: number;
  createdAt: string;
};

type Snapshot = {
  version: 1;
  createdAt: string;
  shop: { name: string | null; promptpayId: string | null };
  categories: Array<{ id: number; name: string }>;
  products: Array<{
    id: number;
    name: string;
    price: number;
    barcode: string;
    stock: number;
    categoryId: number | null;
    imageUrl: string | null;
  }>;
  sales: Array<{
    id: number;
    paymentMethod: string;
    total: number;
    tendered: number | null;
    createdAt: string;
    items: Array<{
      productId: number | null;
      name: string;
      barcode: string;
      price: number;
      qty: number;
      lineTotal: number;
    }>;
  }>;
};

function asIso(value: Date | string): string {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

async function buildSnapshot(userId: string): Promise<Snapshot> {
  const sql = await getSql();
  const shop = await sql<{ name: string; promptpay_id: string | null }>`
    select name, promptpay_id from shop_profiles where user_id = ${userId} limit 1
  `;
  const categories = await sql<{ id: number; name: string }>`
    select id, name from categories where user_id = ${userId} order by id
  `;
  const products = await sql<{
    id: number;
    name: string;
    price: string | number;
    barcode: string;
    stock: number;
    category_id: number | null;
    image_url: string | null;
  }>`
    select id, name, price, barcode, stock, category_id, image_url
    from products where user_id = ${userId} order by id
  `;
  const sales = await sql<{
    id: number;
    payment_method: string;
    total: string | number;
    tendered: string | number | null;
    created_at: Date | string;
  }>`
    select id, payment_method, total, tendered, created_at
    from sales where user_id = ${userId} order by id
  `;
  const items = await sql<{
    sale_id: number;
    product_id: number | null;
    name: string;
    barcode: string;
    price: string | number;
    qty: number;
    line_total: string | number;
  }>`
    select si.sale_id, si.product_id, si.name, si.barcode, si.price, si.qty, si.line_total
    from sale_items si
    join sales s on s.id = si.sale_id
    where s.user_id = ${userId}
    order by si.id
  `;
  const itemsBySale = new Map<number, Snapshot["sales"][number]["items"]>();
  for (const row of items) {
    const list = itemsBySale.get(Number(row.sale_id)) ?? [];
    list.push({
      productId: row.product_id == null ? null : Number(row.product_id),
      name: row.name,
      barcode: row.barcode,
      price: Number(row.price),
      qty: Number(row.qty),
      lineTotal: Number(row.line_total),
    });
    itemsBySale.set(Number(row.sale_id), list);
  }
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    shop: {
      name: shop[0]?.name ?? null,
      promptpayId: shop[0]?.promptpay_id ?? null,
    },
    categories: categories.map((row) => ({ id: Number(row.id), name: row.name })),
    products: products.map((row) => ({
      id: Number(row.id),
      name: row.name,
      price: Number(row.price),
      barcode: row.barcode,
      stock: Number(row.stock),
      categoryId: row.category_id == null ? null : Number(row.category_id),
      imageUrl: row.image_url || null,
    })),
    sales: sales.map((row) => ({
      id: Number(row.id),
      paymentMethod: row.payment_method,
      total: Number(row.total),
      tendered: row.tendered == null ? null : Number(row.tendered),
      createdAt: asIso(row.created_at),
      items: itemsBySale.get(Number(row.id)) ?? [],
    })),
  };
}

async function prune(userId: string) {
  const sql = await getSql();
  await sql.query(
    `
    delete from data_backups
    where user_id = $1
      and id not in (
        select id from data_backups
        where user_id = $1
        order by created_at desc
        limit $2
      )
    `,
    [userId, KEEP],
  );
}

async function saveSnapshot(userId: string, source: "auto" | "manual"): Promise<BackupMeta> {
  const snapshot = await buildSnapshot(userId);
  const payload = JSON.stringify(snapshot);
  const sql = await getSql();
  const rows = await sql<{ id: number; created_at: Date | string; bytes: number }>`
    insert into data_backups (user_id, source, bytes, payload)
    values (${userId}, ${source}, ${payload.length}, ${payload})
    returning id, created_at, bytes
  `;
  const row = rows[0];
  if (!row) throw new Error("ไม่สามารถสร้างไฟล์สำรองได้");
  await prune(userId);
  return {
    id: Number(row.id),
    source,
    bytes: Number(row.bytes),
    createdAt: asIso(row.created_at),
  };
}

export const listBackups = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{
      id: number;
      source: "auto" | "manual";
      bytes: number;
      created_at: Date | string;
    }>`
      select id, source, bytes, created_at
      from data_backups
      where user_id = ${context.userId}
      order by created_at desc
    `;
    return rows.map(
      (row) =>
        ({
          id: Number(row.id),
          source: row.source,
          bytes: Number(row.bytes),
          createdAt: asIso(row.created_at),
        }) satisfies BackupMeta,
    );
  });

export const ensureAutoBackup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const latest = await sql<{ created_at: Date | string }>`
      select created_at from data_backups
      where user_id = ${context.userId}
      order by created_at desc
      limit 1
    `;
    if (latest[0]) {
      const age = Date.now() - new Date(asIso(latest[0].created_at)).getTime();
      if (Number.isFinite(age) && age < AUTO_EVERY_MS) {
        return { created: false as const };
      }
    }
    const meta = await saveSnapshot(context.userId, "auto");
    return { created: true as const, backup: meta };
  });

export const createManualBackup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => saveSnapshot(context.userId, "manual"));

export const downloadBackup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<{ payload: string; created_at: Date | string }>`
      select payload, created_at from data_backups
      where id = ${data.id} and user_id = ${context.userId}
      limit 1
    `;
    if (!rows[0]) throw new Error("ไม่พบไฟล์สำรอง");
    return { payload: rows[0].payload, createdAt: asIso(rows[0].created_at) };
  });

const snapshotSchema = z.object({
  version: z.literal(1),
  createdAt: z.string().optional(),
  shop: z.object({
    name: z.string().nullable(),
    promptpayId: z.string().nullable(),
  }),
  categories: z.array(z.object({ id: z.number(), name: z.string() })),
  products: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      price: z.number(),
      barcode: z.string(),
      stock: z.number(),
      categoryId: z.number().nullable(),
      imageUrl: z.string().nullable(),
    }),
  ),
  sales: z.array(
    z.object({
      id: z.number(),
      paymentMethod: z.string(),
      total: z.number(),
      tendered: z.number().nullable(),
      createdAt: z.string(),
      items: z.array(
        z.object({
          productId: z.number().nullable(),
          name: z.string(),
          barcode: z.string(),
          price: z.number(),
          qty: z.number(),
          lineTotal: z.number(),
        }),
      ),
    }),
  ),
});

async function applySnapshot(userId: string, snapshot: Snapshot) {
  const sql = await getSql();
  await sql.query(
    `delete from sale_items where sale_id in (select id from sales where user_id = $1)`,
    [userId],
  );
  await sql.query(`delete from sales where user_id = $1`, [userId]);
  await sql.query(`delete from products where user_id = $1`, [userId]);
  await sql.query(`delete from categories where user_id = $1`, [userId]);
  await sql.query(`delete from shop_profiles where user_id = $1`, [userId]);

  if (snapshot.shop.name) {
    await sql.query(
      `insert into shop_profiles (user_id, name, promptpay_id) values ($1, $2, $3)`,
      [userId, snapshot.shop.name, snapshot.shop.promptpayId],
    );
  }

  for (const category of snapshot.categories) {
    await sql.query(
      `insert into categories (id, user_id, name) values ($1, $2, $3)`,
      [category.id, userId, category.name],
    );
  }
  for (const product of snapshot.products) {
    await sql.query(
      `insert into products (id, user_id, name, price, barcode, stock, category_id, image_url)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        product.id,
        userId,
        product.name,
        product.price,
        product.barcode,
        product.stock,
        product.categoryId,
        product.imageUrl,
      ],
    );
  }
  for (const sale of snapshot.sales) {
    await sql.query(
      `insert into sales (id, user_id, payment_method, total, tendered, created_at)
       values ($1, $2, $3, $4, $5, $6::timestamptz)`,
      [sale.id, userId, sale.paymentMethod, sale.total, sale.tendered, sale.createdAt],
    );
    for (const item of sale.items) {
      await sql.query(
        `insert into sale_items (sale_id, product_id, name, barcode, price, qty, line_total)
         values ($1, $2, $3, $4, $5, $6, $7)`,
        [sale.id, item.productId, item.name, item.barcode, item.price, item.qty, item.lineTotal],
      );
    }
  }

  await sql.query(
    `select setval('categories_id_seq', coalesce((select max(id) from categories), 1))`,
  );
  await sql.query(
    `select setval('products_id_seq', coalesce((select max(id) from products), 1))`,
  );
  await sql.query(`select setval('sales_id_seq', coalesce((select max(id) from sales), 1))`);
}

export const restoreBackup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<{ payload: string }>`
      select payload from data_backups
      where id = ${data.id} and user_id = ${context.userId}
      limit 1
    `;
    if (!rows[0]) throw new Error("ไม่พบไฟล์สำรอง");
    const parsed = snapshotSchema.parse(JSON.parse(rows[0].payload));
    await applySnapshot(context.userId, { ...parsed, createdAt: parsed.createdAt ?? new Date().toISOString() });
    return { ok: true as const };
  });

export const restoreBackupFile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(z.object({ payload: z.string().min(2) }))
  .handler(async ({ context, data }) => {
    let json: unknown;
    try {
      json = JSON.parse(data.payload);
    } catch {
      throw new Error("ไฟล์สำรองไม่ถูกต้อง");
    }
    const parsed = snapshotSchema.parse(json);
    await applySnapshot(context.userId, { ...parsed, createdAt: parsed.createdAt ?? new Date().toISOString() });
    return { ok: true as const };
  });
