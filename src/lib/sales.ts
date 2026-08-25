import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

export const PAYMENT_METHODS = ["cash", "transfer", "promptpay"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export type SaleRecord = {
  id: number;
  paymentMethod: PaymentMethod;
  total: number;
  tendered: number | null;
  createdAt: string;
};

export type TodaySales = {
  total: number;
  bills: number;
  itemsSold: number;
  cash: number;
  transfer: number;
  promptpay: number;
};

export const TODAY_SALES_KEY = ["sales-today"] as const;

const checkoutInput = z.object({
  paymentMethod: z.enum(PAYMENT_METHODS),
  tendered: z.number().nonnegative().nullable().optional(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        qty: z.number().int().positive(),
      }),
    )
    .min(1, "ตะกร้าว่าง")
    .max(100),
});

function bangkokDayRange(now = new Date()): { start: string; end: string } {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return {
    start: new Date(`${day}T00:00:00+07:00`).toISOString(),
    end: new Date(`${day}T24:00:00+07:00`).toISOString(),
  };
}

export const checkoutSale = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(checkoutInput)
  .handler(async ({ context, data }) => {
    const ids = data.items.map((item) => item.productId);
    const qtys = data.items.map((item) => item.qty);
    const unique = new Set(ids);
    if (unique.size !== ids.length) throw new Error("รายการในตะกร้าซ้ำ กรุณาลองใหม่");

    const sql = await getSql();
    const catalog = await sql.query<{
      id: number;
      name: string;
      stock: number;
      price: string | number;
    }>(
      `select id, name, stock, price from products where user_id = $1 and id = any($2::int[])`,
      [context.userId, ids],
    );
    if (catalog.length !== ids.length) {
      throw new Error("ไม่พบสินค้าบางรายการในคลัง");
    }
    const byId = new Map(catalog.map((row) => [Number(row.id), row]));
    let total = 0;
    for (const item of data.items) {
      const product = byId.get(item.productId);
      if (!product) throw new Error("ไม่พบสินค้าบางรายการในคลัง");
      if (Number(product.stock) < item.qty) {
        throw new Error(`สต็อกไม่พอสำหรับ ${product.name}`);
      }
      total += Number(product.price) * item.qty;
    }
    if (data.paymentMethod === "cash") {
      const tendered = data.tendered ?? 0;
      if (tendered < total) throw new Error("จำนวนเงินที่รับมาไม่พอ");
    }

    const rows = await sql.query<{
      id: number;
      total: string | number;
      payment_method: PaymentMethod;
      tendered: string | number | null;
      created_at: Date | string;
    }>(
      `
      with items as (
        select * from unnest($1::int[], $2::int[]) as t(product_id, qty)
      ),
      sourced as (
        select p.id, p.name, p.barcode, p.price::numeric as price, i.qty, p.stock
        from items i
        join products p on p.id = i.product_id and p.user_id = $3
      ),
      guard as (
        select
          (select count(*) from items) as requested,
          (select count(*) from sourced) as found,
          coalesce((select bool_and(stock >= qty) from sourced), false) as stock_ok
      ),
      sale as (
        insert into sales (user_id, payment_method, total, tendered)
        select $3, $4, (select sum(price * qty) from sourced), $5
        from guard
        where requested = found and requested > 0 and stock_ok
        returning id, total, payment_method, tendered, created_at
      ),
      _lines as (
        insert into sale_items (sale_id, product_id, name, barcode, price, qty, line_total)
        select sale.id, s.id, s.name, s.barcode, s.price, s.qty, s.price * s.qty
        from sourced s, sale
        returning id
      ),
      _stock as (
        update products p
        set stock = p.stock - s.qty, updated_at = now()
        from sourced s, sale
        where p.id = s.id and p.user_id = $3
        returning p.id
      )
      select id, total, payment_method, tendered, created_at from sale
      `,
      [ids, qtys, context.userId, data.paymentMethod, data.tendered ?? null],
    );

    const row = rows[0];
    if (!row) {
      throw new Error("สต็อกไม่พอ หรือไม่พบสินค้า กรุณาตรวจสอบตะกร้า");
    }

    return {
      id: Number(row.id),
      paymentMethod: row.payment_method,
      total,
      tendered: row.tendered == null ? null : Number(row.tendered),
      createdAt:
        row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    } satisfies SaleRecord;
  });

export const getTodaySales = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { start, end } = bangkokDayRange();
    const sql = await getSql();
    const rows = await sql.query<{
      total: string | number;
      bills: string | number;
      cash: string | number;
      transfer: string | number;
      promptpay: string | number;
      items_sold: string | number;
    }>(
      `
      select
        coalesce(sum(s.total), 0) as total,
        count(*)::int as bills,
        coalesce(sum(case when s.payment_method = 'cash' then s.total else 0 end), 0) as cash,
        coalesce(sum(case when s.payment_method = 'transfer' then s.total else 0 end), 0) as transfer,
        coalesce(sum(case when s.payment_method = 'promptpay' then s.total else 0 end), 0) as promptpay,
        coalesce((
          select sum(si.qty)
          from sale_items si
          join sales sx on sx.id = si.sale_id
          where sx.user_id = $1
            and sx.created_at >= $2::timestamptz
            and sx.created_at < $3::timestamptz
        ), 0)::int as items_sold
      from sales s
      where s.user_id = $1
        and s.created_at >= $2::timestamptz
        and s.created_at < $3::timestamptz
      `,
      [context.userId, start, end],
    );
    const row = rows[0];
    return {
      total: Number(row?.total ?? 0),
      bills: Number(row?.bills ?? 0),
      itemsSold: Number(row?.items_sold ?? 0),
      cash: Number(row?.cash ?? 0),
      transfer: Number(row?.transfer ?? 0),
      promptpay: Number(row?.promptpay ?? 0),
    } satisfies TodaySales;
  });
