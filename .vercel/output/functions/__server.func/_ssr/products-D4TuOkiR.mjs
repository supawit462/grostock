import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { r as createServerFn } from "./ssr.mjs";
import { L as string, N as number, P as object } from "../_libs/@better-auth/core+[...].mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { r as cn } from "./button-B4qSslQ7.mjs";
import { t as authMiddleware } from "./middleware-BgRJ_JU_.mjs";
import { n as createSsrRpc } from "./router-DkufMkmZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/products-D4TuOkiR.js
var import_jsx_runtime = require_jsx_runtime();
var badgeVariants = cva("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", {
	variants: { variant: {
		default: "bg-secondary text-secondary-foreground",
		success: "bg-accent text-accent-foreground",
		warning: "bg-warning-soft text-warning-foreground",
		danger: "bg-danger-soft text-destructive"
	} },
	defaultVariants: { variant: "default" }
});
function Badge({ className, variant, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn(badgeVariants({ variant }), className),
		...props
	});
}
function Card({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("rounded-xl border border-border bg-card text-card-foreground shadow-[var(--shadow-card)]", className),
		...props
	});
}
function CardContent({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("p-5 pt-0", className),
		...props
	});
}
function formatBaht(value) {
	return new Intl.NumberFormat("th-TH", {
		style: "currency",
		currency: "THB",
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(value);
}
function formatStock(value) {
	return new Intl.NumberFormat("th-TH").format(value);
}
var CACHE_KEY = "bai.products.v1";
function cacheProducts(products) {
	if (typeof window === "undefined") return;
	try {
		const payload = {
			at: Date.now(),
			products
		};
		window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
	} catch {}
}
function getCachedProducts() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(CACHE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed.products) ? parsed.products : [];
	} catch {
		return [];
	}
}
function findCachedByBarcode(barcode) {
	const needle = barcode.trim();
	if (!needle) return null;
	return getCachedProducts().find((p) => p.barcode === needle) ?? null;
}
function upsertCachedProduct(product) {
	const current = getCachedProducts();
	cacheProducts(current.some((p) => p.id === product.id) ? current.map((p) => p.id === product.id ? product : p) : [...current, product]);
}
var productInput = object({
	name: string().trim().min(1, "กรุณากรอกชื่อสินค้า"),
	price: number().nonnegative("ราคาต้องไม่ติดลบ"),
	barcode: string().trim().min(1, "กรุณากรอกบาร์โค้ด"),
	stock: number().int("จำนวนสต็อกต้องเป็นจำนวนเต็ม").nonnegative("สต็อกต้องไม่ติดลบ")
});
var listProducts = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e34c3bc8ce7cecd640542cf4ee5b438bf6de146316880ab88e6bfdd5ed480a2a"));
var lookupProduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(object({ barcode: string().trim().min(1) })).handler(createSsrRpc("4e17f58104ba25f763bfcd33049619871a15ed72dfb6a2df623569b5cb636228"));
var createProduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(productInput).handler(createSsrRpc("4423d602a039b6f6555b9da596604b79d01ade4e071081365dd7ffe18a003fd7"));
var updateProduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(productInput.extend({ id: number().int().positive() })).handler(createSsrRpc("0fbb2ce216107b7d8a61a816107533331c46ca20f71d337a693cef34f56bfeb7"));
var deleteProduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(object({ id: number().int().positive() })).handler(createSsrRpc("5faaf5cd25a76cc245b0fc0a2013d9b08a6f443dc22f3fdd789721367756185c"));
var adjustStock = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(object({
	id: number().int().positive(),
	delta: number().int()
})).handler(createSsrRpc("080574a92a98a7b942fd1e29c9c995b6b3f8077944dd593f88844d520baae769"));
var seedSampleProducts = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("014b1aaa55ef7509fcb9b40a20c33a182b5afbbd42ae146d63aaada8ddb418ef"));
//#endregion
export { cacheProducts as a, findCachedByBarcode as c, getCachedProducts as d, listProducts as f, upsertCachedProduct as g, updateProduct as h, adjustStock as i, formatBaht as l, seedSampleProducts as m, Card as n, createProduct as o, lookupProduct as p, CardContent as r, deleteProduct as s, Badge as t, formatStock as u };
