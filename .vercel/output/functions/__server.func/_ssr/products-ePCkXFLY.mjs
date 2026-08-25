import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { L as string, N as number, P as object } from "../_libs/@better-auth/core+[...].mjs";
import { t as authMiddleware } from "./middleware-BgRJ_JU_.mjs";
import { r as getSql } from "./db-DDp2sOYW.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/products-ePCkXFLY.js
var SAMPLE_PRODUCTS = [
	{
		name: "น้ำดื่มคริสตัล 600 มล.",
		price: 10,
		barcode: "8851959132012",
		stock: 48
	},
	{
		name: "มาม่า ต้มยำกุ้ง",
		price: 8,
		barcode: "8850987101168",
		stock: 72
	},
	{
		name: "กาแฟเบอร์ดี้ โรบัสต้า",
		price: 15,
		barcode: "8851123212016",
		stock: 36
	},
	{
		name: "โค้ก 325 มล.",
		price: 13,
		barcode: "8851959133255",
		stock: 24
	},
	{
		name: "เลย์ รสโนริสาหร่าย",
		price: 20,
		barcode: "8850718801123",
		stock: 18
	},
	{
		name: "ไข่ไก่ เบอร์ 2 (ฟอง)",
		price: 4.5,
		barcode: "8850000000002",
		stock: 60
	},
	{
		name: "นมเมจิ รสจืด 200 มล.",
		price: 12,
		barcode: "8850188321017",
		stock: 30
	},
	{
		name: "ยาสีฟันคอลเกต",
		price: 45,
		barcode: "8850006310111",
		stock: 12
	},
	{
		name: "ทิชชู่เปา",
		price: 35,
		barcode: "8850000450018",
		stock: 8
	},
	{
		name: "สบู่ลักส์",
		price: 22,
		barcode: "8851932001456",
		stock: 3
	}
];
var productInput = object({
	name: string().trim().min(1, "กรุณากรอกชื่อสินค้า"),
	price: number().nonnegative("ราคาต้องไม่ติดลบ"),
	barcode: string().trim().min(1, "กรุณากรอกบาร์โค้ด"),
	stock: number().int("จำนวนสต็อกต้องเป็นจำนวนเต็ม").nonnegative("สต็อกต้องไม่ติดลบ")
});
function asIso(value) {
	if (value instanceof Date) return value.toISOString();
	return String(value);
}
function mapProduct(row) {
	return {
		id: Number(row.id),
		name: row.name,
		price: Number(row.price),
		barcode: row.barcode,
		stock: Number(row.stock),
		createdAt: asIso(row.created_at),
		updatedAt: asIso(row.updated_at)
	};
}
async function findByBarcode(userId, barcode, exceptId) {
	const sql = await getSql();
	if (exceptId != null) return sql`
      select id from products
      where user_id = ${userId} and barcode = ${barcode} and id <> ${exceptId}
      limit 1
    `;
	return sql`
    select id from products
    where user_id = ${userId} and barcode = ${barcode}
    limit 1
  `;
}
var listProducts_createServerFn_handler = createServerRpc({
	id: "e34c3bc8ce7cecd640542cf4ee5b438bf6de146316880ab88e6bfdd5ed480a2a",
	name: "listProducts",
	filename: "src/lib/products.ts"
}, (opts) => listProducts.__executeServer(opts));
var listProducts = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listProducts_createServerFn_handler, async ({ context }) => {
	return (await (await getSql())`
      select id, name, price, barcode, stock, created_at, updated_at
      from products
      where user_id = ${context.userId}
      order by name asc
    `).map(mapProduct);
});
var lookupProduct_createServerFn_handler = createServerRpc({
	id: "4e17f58104ba25f763bfcd33049619871a15ed72dfb6a2df623569b5cb636228",
	name: "lookupProduct",
	filename: "src/lib/products.ts"
}, (opts) => lookupProduct.__executeServer(opts));
var lookupProduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(object({ barcode: string().trim().min(1) })).handler(lookupProduct_createServerFn_handler, async ({ context, data }) => {
	const rows = await (await getSql())`
      select id, name, price, barcode, stock, created_at, updated_at
      from products
      where user_id = ${context.userId} and barcode = ${data.barcode}
      limit 1
    `;
	return rows[0] ? mapProduct(rows[0]) : null;
});
var createProduct_createServerFn_handler = createServerRpc({
	id: "4423d602a039b6f6555b9da596604b79d01ade4e071081365dd7ffe18a003fd7",
	name: "createProduct",
	filename: "src/lib/products.ts"
}, (opts) => createProduct.__executeServer(opts));
var createProduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(productInput).handler(createProduct_createServerFn_handler, async ({ context, data }) => {
	if ((await findByBarcode(context.userId, data.barcode)).length) throw new Error("บาร์โค้ดนี้มีอยู่ในร้านแล้ว");
	const rows = await (await getSql())`
      insert into products (user_id, name, price, barcode, stock)
      values (${context.userId}, ${data.name}, ${data.price}, ${data.barcode}, ${data.stock})
      returning id, name, price, barcode, stock, created_at, updated_at
    `;
	if (!rows[0]) throw new Error("ไม่สามารถเพิ่มสินค้าได้");
	return mapProduct(rows[0]);
});
var updateProduct_createServerFn_handler = createServerRpc({
	id: "0fbb2ce216107b7d8a61a816107533331c46ca20f71d337a693cef34f56bfeb7",
	name: "updateProduct",
	filename: "src/lib/products.ts"
}, (opts) => updateProduct.__executeServer(opts));
var updateProduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(productInput.extend({ id: number().int().positive() })).handler(updateProduct_createServerFn_handler, async ({ context, data }) => {
	if ((await findByBarcode(context.userId, data.barcode, data.id)).length) throw new Error("บาร์โค้ดนี้มีอยู่ในร้านแล้ว");
	const rows = await (await getSql())`
      update products
      set name = ${data.name},
          price = ${data.price},
          barcode = ${data.barcode},
          stock = ${data.stock},
          updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
      returning id, name, price, barcode, stock, created_at, updated_at
    `;
	if (!rows[0]) throw new Error("ไม่พบสินค้าที่ต้องการแก้ไข");
	return mapProduct(rows[0]);
});
var deleteProduct_createServerFn_handler = createServerRpc({
	id: "5faaf5cd25a76cc245b0fc0a2013d9b08a6f443dc22f3fdd789721367756185c",
	name: "deleteProduct",
	filename: "src/lib/products.ts"
}, (opts) => deleteProduct.__executeServer(opts));
var deleteProduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(object({ id: number().int().positive() })).handler(deleteProduct_createServerFn_handler, async ({ context, data }) => {
	if (!(await (await getSql())`
      delete from products
      where id = ${data.id} and user_id = ${context.userId}
      returning id
    `)[0]) throw new Error("ไม่พบสินค้าที่ต้องการลบ");
	return { ok: true };
});
var adjustStock_createServerFn_handler = createServerRpc({
	id: "080574a92a98a7b942fd1e29c9c995b6b3f8077944dd593f88844d520baae769",
	name: "adjustStock",
	filename: "src/lib/products.ts"
}, (opts) => adjustStock.__executeServer(opts));
var adjustStock = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(object({
	id: number().int().positive(),
	delta: number().int()
})).handler(adjustStock_createServerFn_handler, async ({ context, data }) => {
	const rows = await (await getSql())`
      update products
      set stock = greatest(stock + ${data.delta}, 0),
          updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
      returning id, name, price, barcode, stock, created_at, updated_at
    `;
	if (!rows[0]) throw new Error("ไม่พบสินค้า");
	return mapProduct(rows[0]);
});
var seedSampleProducts_createServerFn_handler = createServerRpc({
	id: "014b1aaa55ef7509fcb9b40a20c33a182b5afbbd42ae146d63aaada8ddb418ef",
	name: "seedSampleProducts",
	filename: "src/lib/products.ts"
}, (opts) => seedSampleProducts.__executeServer(opts));
var seedSampleProducts = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(seedSampleProducts_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const inserted = [];
	for (const item of SAMPLE_PRODUCTS) {
		const rows = await sql`
        insert into products (user_id, name, price, barcode, stock)
        values (${context.userId}, ${item.name}, ${item.price}, ${item.barcode}, ${item.stock})
        on conflict (user_id, barcode) do nothing
        returning id, name, price, barcode, stock, created_at, updated_at
      `;
		if (rows[0]) inserted.push(mapProduct(rows[0]));
	}
	return inserted;
});
//#endregion
export { adjustStock_createServerFn_handler, createProduct_createServerFn_handler, deleteProduct_createServerFn_handler, listProducts_createServerFn_handler, lookupProduct_createServerFn_handler, seedSampleProducts_createServerFn_handler, updateProduct_createServerFn_handler };
