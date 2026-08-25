import { o as __toESM } from "./_runtime.mjs";
import { a as Overlay2, b as require_react, c as Title2, d as DialogContent$1, f as DialogDescription$1, h as DialogTitle$1, i as Description2, l as Dialog$1, m as DialogPortal$1, n as Cancel, o as Portal2, p as DialogOverlay$1, r as Content2, s as Root2, t as Action, u as DialogClose, y as require_jsx_runtime } from "./_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { a as isUnauthorized, i as errorMessage, n as buttonVariants, r as cn, t as Button } from "./_ssr/button-B4qSslQ7.mjs";
import { a as Search, c as Pencil, d as Minus, i as Trash2, r as TriangleAlert, s as Plus, t as X, u as PackageOpen } from "./_libs/lucide-react.mjs";
import { t as Input } from "./_ssr/input-Bj8ljtO-.mjs";
import { t as Label } from "./_ssr/label-QHWAun-J.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "./_libs/tanstack__react-query.mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { a as cacheProducts, f as listProducts, h as updateProduct, i as adjustStock, l as formatBaht, m as seedSampleProducts, n as Card, o as createProduct, r as CardContent, s as deleteProduct, t as Badge, u as formatStock } from "./_ssr/products-D4TuOkiR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_authenticated-Dy0G9LtB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Dialog = Dialog$1;
var DialogPortal = DialogPortal$1;
function DialogOverlay({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
		className: cn("fixed inset-0 z-50 bg-foreground/40 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0", className),
		...props
	});
}
function DialogContent({ className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
		className: cn("fixed z-50 grid w-full gap-4 border border-border bg-card p-5 text-card-foreground shadow-[var(--shadow-card)] duration-[var(--motion-fast)]", "max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:rounded-t-2xl max-sm:rounded-b-none", "sm:top-1/2 sm:left-1/2 sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl", "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", "max-sm:data-[state=closed]:slide-out-to-bottom max-sm:data-[state=open]:slide-in-from-bottom", "sm:data-[state=closed]:zoom-out-95 sm:data-[state=open]:zoom-in-95", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
			className: "absolute top-4 right-4 rounded-sm text-muted-foreground opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: "ปิด"
			})]
		})]
	})] });
}
function DialogHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex flex-col gap-1 pr-8 text-left", className),
		...props
	});
}
function DialogFooter({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className),
		...props
	});
}
function DialogTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
		className: cn("text-lg font-semibold leading-snug", className),
		...props
	});
}
function DialogDescription({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
		className: cn("text-sm text-muted-foreground", className),
		...props
	});
}
var emptyDraft = {
	name: "",
	price: "",
	barcode: "",
	stock: "0"
};
function ProductDialog({ open, product, saving, onOpenChange, onSubmit }) {
	const [draft, setDraft] = (0, import_react.useState)(emptyDraft);
	const [error, setError] = (0, import_react.useState)(null);
	const isEdit = Boolean(product);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setError(null);
		if (product) setDraft({
			name: product.name,
			price: String(product.price),
			barcode: product.barcode,
			stock: String(product.stock)
		});
		else setDraft(emptyDraft);
	}, [open, product]);
	function handleSubmit(event) {
		event.preventDefault();
		const name = draft.name.trim();
		const barcode = draft.barcode.trim();
		const price = Number(draft.price);
		const stock = Number(draft.stock);
		if (!name) {
			setError("กรุณากรอกชื่อสินค้า");
			return;
		}
		if (!barcode) {
			setError("กรุณากรอกบาร์โค้ด");
			return;
		}
		if (!Number.isFinite(price) || price < 0) {
			setError("กรุณากรอกราคาที่ถูกต้อง");
			return;
		}
		if (!Number.isInteger(stock) || stock < 0) {
			setError("จำนวนสต็อกต้องเป็นจำนวนเต็มที่ไม่ติดลบ");
			return;
		}
		setError(null);
		onSubmit({
			name,
			barcode,
			price,
			stock
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleSubmit,
			className: "grid gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: isEdit ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: isEdit ? "ปรับรายละเอียดสินค้าในคลังของคุณ" : "กรอกชื่อ ราคา บาร์โค้ด และจำนวนสต็อก" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "ชื่อสินค้า",
							htmlFor: "product-name",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "product-name",
								value: draft.name,
								onChange: (e) => setDraft((d) => ({
									...d,
									name: e.target.value
								})),
								placeholder: "เช่น น้ำดื่ม 600 มล.",
								autoComplete: "off"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "บาร์โค้ด",
							htmlFor: "product-barcode",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "product-barcode",
								value: draft.barcode,
								onChange: (e) => setDraft((d) => ({
									...d,
									barcode: e.target.value
								})),
								placeholder: "เช่น 8851959132012",
								autoComplete: "off"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "ราคา (บาท)",
								htmlFor: "product-price",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "product-price",
									type: "number",
									inputMode: "decimal",
									min: "0",
									step: "0.01",
									value: draft.price,
									onChange: (e) => setDraft((d) => ({
										...d,
										price: e.target.value
									})),
									placeholder: "0.00"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "จำนวนสต็อก",
								htmlFor: "product-stock",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "product-stock",
									type: "number",
									inputMode: "numeric",
									min: "0",
									step: "1",
									value: draft.stock,
									onChange: (e) => setDraft((d) => ({
										...d,
										stock: e.target.value
									})),
									placeholder: "0"
								})
							})]
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-destructive",
							children: error
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: () => onOpenChange(false),
					children: "ยกเลิก"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: saving,
					children: saving ? "กำลังบันทึก..." : isEdit ? "บันทึกการแก้ไข" : "เพิ่มสินค้า"
				})] })
			]
		}) })
	});
}
function Field({ label, htmlFor, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
			htmlFor,
			children: label
		}), children]
	});
}
var AlertDialog = Root2;
var AlertDialogPortal = Portal2;
function AlertDialogOverlay({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overlay2, {
		className: cn("fixed inset-0 z-50 bg-foreground/40 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0", className),
		...props
	});
}
function AlertDialogContent({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
		className: cn("fixed z-50 grid w-full max-w-md gap-4 border border-border bg-card p-5 text-card-foreground shadow-[var(--shadow-card)]", "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl", "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95", className),
		...props
	})] });
}
function AlertDialogHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex flex-col gap-1 text-left", className),
		...props
	});
}
function AlertDialogFooter({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className),
		...props
	});
}
function AlertDialogTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Title2, {
		className: cn("text-lg font-semibold", className),
		...props
	});
}
function AlertDialogDescription({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Description2, {
		className: cn("text-sm text-muted-foreground", className),
		...props
	});
}
function AlertDialogAction({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
		className: cn(buttonVariants(), className),
		...props
	});
}
function AlertDialogCancel({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cancel, {
		className: cn(buttonVariants({ variant: "outline" }), className),
		...props
	});
}
function Skeleton({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("animate-pulse rounded-md bg-muted", className),
		...props
	});
}
function DashboardPage() {
	const queryClient = useQueryClient();
	const [query, setQuery] = (0, import_react.useState)("");
	const [dialogOpen, setDialogOpen] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [deleting, setDeleting] = (0, import_react.useState)(null);
	const productsQuery = useQuery({
		queryKey: ["products"],
		queryFn: async () => {
			const rows = await listProducts();
			cacheProducts(rows);
			return rows;
		}
	});
	const products = productsQuery.data ?? [];
	const filtered = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		if (!q) return products;
		return products.filter((p) => p.name.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q));
	}, [products, query]);
	const stats = (0, import_react.useMemo)(() => {
		const value = products.reduce((sum, p) => sum + p.price * p.stock, 0);
		const low = products.filter((p) => p.stock <= 5).length;
		return {
			count: products.length,
			value,
			low
		};
	}, [products]);
	const invalidate = () => queryClient.invalidateQueries({ queryKey: ["products"] });
	const saveMutation = useMutation({
		mutationFn: async (draft) => {
			if (editing) return updateProduct({ data: {
				id: editing.id,
				...draft
			} });
			return createProduct({ data: draft });
		},
		onSuccess: async () => {
			toast.success(editing ? "บันทึกสินค้าแล้ว" : "เพิ่มสินค้าแล้ว");
			setDialogOpen(false);
			setEditing(null);
			await invalidate();
		},
		onError: (err) => toast.error(errorMessage(err))
	});
	const stockMutation = useMutation({
		mutationFn: (input) => adjustStock({ data: input }),
		onSuccess: async () => {
			await invalidate();
		},
		onError: (err) => toast.error(errorMessage(err))
	});
	const deleteMutation = useMutation({
		mutationFn: (id) => deleteProduct({ data: { id } }),
		onSuccess: async () => {
			toast.success("ลบสินค้าแล้ว");
			setDeleting(null);
			await invalidate();
		},
		onError: (err) => toast.error(errorMessage(err))
	});
	const seedMutation = useMutation({
		mutationFn: () => seedSampleProducts(),
		onSuccess: async (inserted) => {
			toast.success(inserted.length ? `เพิ่มสินค้าตัวอย่าง ${inserted.length} รายการ` : "สินค้าตัวอย่างมีอยู่ในร้านแล้ว");
			await invalidate();
		},
		onError: (err) => toast.error(errorMessage(err))
	});
	if (productsQuery.isError && isUnauthorized(productsQuery.error)) toast.error("กรุณาเข้าสู่ระบบอีกครั้ง");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "คลังสินค้า"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "ค้นหา เพิ่ม แก้ไข และปรับสต็อกสินค้าในร้าน"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 sm:gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "รายการ",
						value: formatStock(stats.count)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "มูลค่าสต็อก",
						value: formatBaht(stats.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "ใกล้หมด",
						value: formatStock(stats.low),
						warn: stats.low > 0
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 sm:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "ค้นหาชื่อสินค้าหรือบาร์โค้ด",
						className: "pl-10",
						"aria-label": "ค้นหาสินค้า"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					className: "sm:w-auto",
					onClick: () => {
						setEditing(null);
						setDialogOpen(true);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "เพิ่มสินค้า"]
				})]
			}),
			productsQuery.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-36 rounded-xl" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-36 rounded-xl" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-36 rounded-xl" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-36 rounded-xl" })
				]
			}) : productsQuery.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex flex-col items-center gap-3 py-10 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-8 text-destructive" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: errorMessage(productsQuery.error, "โหลดรายการสินค้าไม่สำเร็จ")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => void productsQuery.refetch(),
						children: "ลองใหม่"
					})
				]
			}) }) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex flex-col items-center gap-3 py-12 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-14 place-items-center rounded-full bg-muted text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageOpen, { className: "size-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: query ? "ไม่พบสินค้าที่ค้นหา" : "ยังไม่มีสินค้าในร้าน"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: query ? "ลองเปลี่ยนคำค้นหา หรือเพิ่มสินค้าใหม่" : "เริ่มจากเพิ่มสินค้าแรก หรือเติมรายการตัวอย่าง"
					})] }),
					!query ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2 sm:flex-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							onClick: () => setDialogOpen(true),
							children: "เพิ่มสินค้าแรก"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							disabled: seedMutation.isPending,
							onClick: () => seedMutation.mutate(),
							children: seedMutation.isPending ? "กำลังเติม..." : "เติมสินค้าตัวอย่าง"
						})]
					}) : null
				]
			}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-3 sm:grid-cols-2",
				children: filtered.map((product) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductCard, {
					product,
					busy: stockMutation.isPending && stockMutation.variables?.id === product.id || deleteMutation.isPending && deleting?.id === product.id,
					onEdit: () => {
						setEditing(product);
						setDialogOpen(true);
					},
					onDelete: () => setDeleting(product),
					onAdjust: (delta) => stockMutation.mutate({
						id: product.id,
						delta
					})
				}) }, product.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductDialog, {
				open: dialogOpen,
				product: editing,
				saving: saveMutation.isPending,
				onOpenChange: (open) => {
					setDialogOpen(open);
					if (!open) setEditing(null);
				},
				onSubmit: (draft) => saveMutation.mutate(draft)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: Boolean(deleting),
				onOpenChange: (open) => !open && setDeleting(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "ลบสินค้านี้?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: deleting ? `จะลบ “${deleting.name}” ออกจากคลังอย่างถาวร` : "สินค้านี้จะถูกลบออกจากคลัง" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "ยกเลิก" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					className: "bg-destructive text-destructive-foreground hover:opacity-90",
					onClick: () => deleting && deleteMutation.mutate(deleting.id),
					children: "ลบสินค้า"
				})] })] })
			})
		]
	});
}
function Stat({ label, value, warn }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-card px-3 py-3 shadow-[var(--shadow-card)] sm:px-4 sm:py-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 text-base font-semibold tabular-nums sm:text-lg ${warn ? "text-warning-foreground" : ""}`,
			children: value
		})]
	});
}
function ProductCard({ product, busy, onEdit, onDelete, onAdjust }) {
	const stockTone = product.stock === 0 ? "danger" : product.stock <= 5 ? "warning" : "success";
	const stockLabel = product.stock === 0 ? "หมดสต็อก" : product.stock <= 5 ? "ใกล้หมด" : "มีของ";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "truncate font-semibold leading-snug",
						children: product.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 font-mono text-xs text-muted-foreground",
						children: product.barcode
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "shrink-0 text-base font-semibold tabular-nums",
					children: formatBaht(product.price)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: stockTone,
					children: [
						stockLabel,
						" · ",
						formatStock(product.stock)
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							size: "icon-sm",
							disabled: busy || product.stock <= 0,
							"aria-label": "ลดสต็อก",
							onClick: () => onAdjust(-1),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-8 text-center text-sm font-medium tabular-nums",
							children: formatStock(product.stock)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							size: "icon-sm",
							disabled: busy,
							"aria-label": "เพิ่มสต็อก",
							onClick: () => onAdjust(1),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					className: "flex-1",
					onClick: onEdit,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-3.5" }), "แก้ไข"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "ghost",
					size: "sm",
					className: "text-destructive",
					onClick: onDelete,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), "ลบ"]
				})]
			})
		]
	});
}
//#endregion
export { DashboardPage as component };
