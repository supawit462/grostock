import { o as __toESM } from "../_runtime.mjs";
import { b as require_react, y as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { a as isUnauthorized, i as errorMessage, t as Button } from "./button-B4qSslQ7.mjs";
import { a as Search, b as CameraOff, l as PackageSearch, n as WifiOff, p as LoaderCircle, v as CloudOff, y as Camera } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-Bj8ljtO-.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as cacheProducts, c as findCachedByBarcode, d as getCachedProducts, f as listProducts, g as upsertCachedProduct, l as formatBaht, n as Card, p as lookupProduct, r as CardContent, t as Badge, u as formatStock } from "./products-D4TuOkiR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/scan-CSAFmGm-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function getBarcodeDetector() {
	const Ctor = window.BarcodeDetector;
	if (!Ctor) return null;
	try {
		return new Ctor({ formats: [
			"ean_13",
			"ean_8",
			"upc_a",
			"upc_e",
			"code_128",
			"code_39",
			"qr_code"
		] });
	} catch {
		return new Ctor();
	}
}
function ScannerView({ onDetect }) {
	const videoRef = (0, import_react.useRef)(null);
	const hostRef = (0, import_react.useRef)(null);
	const streamRef = (0, import_react.useRef)(null);
	const html5Ref = (0, import_react.useRef)(null);
	const rafRef = (0, import_react.useRef)(0);
	const lastHitRef = (0, import_react.useRef)({
		value: "",
		at: 0
	});
	const onDetectRef = (0, import_react.useRef)(onDetect);
	const [engine, setEngine] = (0, import_react.useState)(null);
	const [starting, setStarting] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	onDetectRef.current = onDetect;
	const active = engine !== null;
	function emit(value) {
		const code = value.trim();
		if (!code) return;
		const now = Date.now();
		if (code === lastHitRef.current.value && now - lastHitRef.current.at < 1600) return;
		lastHitRef.current = {
			value: code,
			at: now
		};
		if (typeof navigator !== "undefined" && "vibrate" in navigator) try {
			navigator.vibrate(40);
		} catch {}
		onDetectRef.current(code);
	}
	async function stopAll() {
		if (rafRef.current) cancelAnimationFrame(rafRef.current);
		rafRef.current = 0;
		if (html5Ref.current) {
			try {
				await html5Ref.current.stop();
			} catch {}
			html5Ref.current = null;
		}
		if (streamRef.current) {
			for (const track of streamRef.current.getTracks()) track.stop();
			streamRef.current = null;
		}
		if (videoRef.current) videoRef.current.srcObject = null;
	}
	async function startNative() {
		const video = videoRef.current;
		if (!video) throw new Error("ไม่พบกล้อง");
		const detector = getBarcodeDetector();
		if (!detector) return false;
		const stream = await navigator.mediaDevices.getUserMedia({
			audio: false,
			video: { facingMode: { ideal: "environment" } }
		});
		streamRef.current = stream;
		video.srcObject = stream;
		await video.play();
		const tick = async () => {
			if (video.readyState >= 2) try {
				const codes = await detector.detect(video);
				if (codes[0]?.rawValue) emit(codes[0].rawValue);
			} catch {}
			rafRef.current = requestAnimationFrame(() => {
				tick();
			});
		};
		tick();
		return true;
	}
	async function startHtml5() {
		const host = hostRef.current;
		if (!host) throw new Error("ไม่พบกล้อง");
		const { Html5Qrcode } = await import("../_libs/html5-qrcode.mjs").then((n) => n.t);
		const scanner = new Html5Qrcode(host.id, { verbose: false });
		html5Ref.current = scanner;
		await scanner.start({ facingMode: "environment" }, {
			fps: 8,
			qrbox: {
				width: 240,
				height: 240
			}
		}, (decoded) => emit(decoded), () => void 0);
	}
	async function start() {
		setStarting(true);
		setError(null);
		try {
			if (!navigator.mediaDevices?.getUserMedia) throw new Error("เบราว์เซอร์นี้ไม่รองรับกล้อง");
			if (await startNative()) setEngine("native");
			else {
				await stopAll();
				setEngine("html5");
				await new Promise((resolve) => {
					requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
				});
				await startHtml5();
			}
		} catch (err) {
			await stopAll();
			setEngine(null);
			const message = err instanceof Error && /NotAllowed|Permission/i.test(err.name + err.message) ? "ไม่ได้รับอนุญาตให้ใช้กล้อง กรุณาอนุญาตแล้วลองใหม่" : err instanceof Error ? err.message : "เปิดกล้องไม่สำเร็จ";
			setError(message);
		} finally {
			setStarting(false);
		}
	}
	async function stop() {
		await stopAll();
		setEngine(null);
	}
	(0, import_react.useEffect)(() => {
		return () => {
			stopAll();
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative overflow-hidden rounded-xl border border-border bg-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						ref: videoRef,
						className: engine === "native" ? "aspect-[3/4] w-full object-cover sm:aspect-video" : "hidden",
						playsInline: true,
						muted: true,
						autoPlay: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						id: "bai-scanner",
						ref: hostRef,
						className: engine === "html5" ? "min-h-64 overflow-hidden [&_video]:h-full [&_video]:w-full [&_video]:object-cover" : "hidden"
					}),
					!active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex aspect-[3/4] flex-col items-center justify-center gap-3 px-6 text-center sm:aspect-video",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid size-14 place-items-center rounded-full bg-card/10 text-primary-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "size-6" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-primary-foreground/80",
							children: "เปิดกล้องเพื่อสแกนบาร์โค้ดหรือ QR"
						})]
					}) : engine === "native" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pointer-events-none absolute inset-0 grid place-items-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-44 w-56 rounded-md border-2 border-primary-foreground/80 shadow-[0_0_0_999px_color-mix(in_oklab,var(--color-foreground)_45%,transparent)]" })
					}) : null
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: error
			}) : null,
			active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				onClick: () => void stop(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraOff, { className: "size-4" }), "ปิดกล้อง"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				onClick: () => void start(),
				disabled: starting,
				children: [starting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "size-4" }), starting ? "กำลังเปิดกล้อง..." : "เปิดกล้องสแกน"]
			})
		]
	});
}
function ScanPage() {
	const [online, setOnline] = (0, import_react.useState)(typeof navigator === "undefined" ? true : navigator.onLine);
	const [manual, setManual] = (0, import_react.useState)("");
	const [lookup, setLookup] = (0, import_react.useState)({ status: "idle" });
	useQuery({
		queryKey: ["products"],
		queryFn: async () => {
			const rows = await listProducts();
			cacheProducts(rows);
			return rows;
		}
	});
	(0, import_react.useEffect)(() => {
		const on = () => setOnline(true);
		const off = () => setOnline(false);
		window.addEventListener("online", on);
		window.addEventListener("offline", off);
		return () => {
			window.removeEventListener("online", on);
			window.removeEventListener("offline", off);
		};
	}, []);
	async function runLookup(raw) {
		const barcode = raw.trim();
		if (!barcode) return;
		setLookup({
			status: "loading",
			barcode
		});
		const cached = findCachedByBarcode(barcode);
		try {
			const product = await lookupProduct({ data: { barcode } });
			if (product) {
				upsertCachedProduct(product);
				setLookup({
					status: "found",
					product,
					source: "network",
					barcode
				});
				return;
			}
			setLookup({
				status: "missing",
				barcode,
				offline: false
			});
		} catch (err) {
			if (isUnauthorized(err)) {
				toast.error("กรุณาเข้าสู่ระบบอีกครั้ง");
				setLookup({
					status: "error",
					message: errorMessage(err),
					barcode
				});
				return;
			}
			if (cached) {
				setLookup({
					status: "found",
					product: cached,
					source: "cache",
					barcode
				});
				return;
			}
			if (getCachedProducts().length === 0) {
				setLookup({
					status: "error",
					message: "ออฟไลน์อยู่ และยังไม่มีข้อมูลสินค้าที่เคยโหลดไว้",
					barcode
				});
				return;
			}
			setLookup({
				status: "missing",
				barcode,
				offline: true
			});
		}
	}
	function handleManual(event) {
		event.preventDefault();
		runLookup(manual);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid max-w-lg gap-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "สแกนสินค้า"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "ดูชื่อ ราคา และสต็อกจากบาร์โค้ด — หน้านี้ดูได้อย่างเดียว ไม่ตัดสต็อก"
				})]
			}),
			!online ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 rounded-md border border-border bg-muted px-3 py-2 text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "size-4 shrink-0" }), "โหมดออฟไลน์ — แสดงสินค้าที่เคยโหลดไว้"]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScannerView, { onDetect: (code) => void runLookup(code) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleManual,
				className: "grid gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "manual-barcode",
					className: "text-sm font-medium",
					children: "หรือกรอกบาร์โค้ด"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "manual-barcode",
						value: manual,
						onChange: (e) => setManual(e.target.value),
						placeholder: "ยิงสแกนเนอร์ หรือพิมพ์รหัส",
						autoComplete: "off",
						autoCapitalize: "off"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "secondary",
						"aria-label": "ค้นหาบาร์โค้ด",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4" })
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultPanel, { state: lookup })
		]
	});
}
function ResultPanel({ state }) {
	if (state.status === "idle") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "flex flex-col items-center gap-2 py-10 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackageSearch, { className: "size-8 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "สแกนหรือกรอกบาร์โค้ดเพื่อดูข้อมูลสินค้า"
		})]
	}) });
	if (state.status === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "py-8 text-center text-sm text-muted-foreground",
		children: [
			"กำลังค้นหา ",
			state.barcode,
			"..."
		]
	}) });
	if (state.status === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "py-8 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-destructive",
			children: state.message
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 font-mono text-xs text-muted-foreground",
			children: state.barcode
		})]
	}) });
	if (state.status === "missing") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "py-8 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: "ไม่พบสินค้า"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 font-mono text-sm text-muted-foreground",
				children: state.barcode
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: state.offline ? "ไม่มีรายการนี้ในคลังที่บันทึกไว้บนเครื่อง" : "ยังไม่มีบาร์โค้ดนี้ในคลังสินค้า"
			})
		]
	}) });
	const { product, source } = state;
	const stockTone = product.stock === 0 ? "danger" : product.stock <= 5 ? "warning" : "success";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "grid gap-4 pt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "สินค้าที่พบ"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 text-xl font-semibold leading-snug",
					children: product.name
				})] }), source === "cache" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: "warning",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudOff, { className: "mr-1 size-3" }), "จากเครื่อง"]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "grid grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md bg-muted px-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs text-muted-foreground",
						children: "ราคา"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-1 text-lg font-semibold tabular-nums",
						children: formatBaht(product.price)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-md bg-muted px-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs text-muted-foreground",
						children: "สต็อกปัจจุบัน"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
						className: "mt-1 flex items-center gap-2 text-lg font-semibold tabular-nums",
						children: [formatStock(product.stock), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: stockTone,
							children: product.stock === 0 ? "หมด" : product.stock <= 5 ? "ใกล้หมด" : "มีของ"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted-foreground",
				children: ["บาร์โค้ด ", product.barcode]
			})
		]
	}) });
}
//#endregion
export { ScanPage as component };
