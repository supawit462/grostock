import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ScannerViewProps = {
  onDetect: (barcode: string) => void;
  debounceMs?: number;
  compact?: boolean;
  startLabel?: string;
  stopOnDetect?: boolean;
};

type BarcodeDetectorLike = {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue: string }>>;
};

function getBarcodeDetector(): BarcodeDetectorLike | null {
  const Ctor = (
    window as unknown as {
      BarcodeDetector?: new (opts?: { formats?: string[] }) => BarcodeDetectorLike;
    }
  ).BarcodeDetector;
  if (!Ctor) return null;
  try {
    return new Ctor({
      formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "qr_code"],
    });
  } catch {
    return new Ctor();
  }
}

export function ScannerView({
  onDetect,
  debounceMs = 1600,
  compact = false,
  startLabel = "เปิดกล้องสแกน",
  stopOnDetect = false,
}: ScannerViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const html5Ref = useRef<{ stop: () => Promise<void> } | null>(null);
  const rafRef = useRef<number>(0);
  const lastHitRef = useRef({ value: "", at: 0 });
  const onDetectRef = useRef(onDetect);
  const [engine, setEngine] = useState<"native" | "html5" | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  onDetectRef.current = onDetect;
  const active = engine !== null;

  const stopOnDetectRef = useRef(stopOnDetect);
  stopOnDetectRef.current = stopOnDetect;

  function emit(value: string) {
    const code = value.trim();
    if (!code) return;
    const now = Date.now();
    if (code === lastHitRef.current.value && now - lastHitRef.current.at < debounceMs) return;
    lastHitRef.current = { value: code, at: now };
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(40);
      } catch {
        /* ignore */
      }
    }
    onDetectRef.current(code);
    if (stopOnDetectRef.current) void stop();
  }

  async function stopAll() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    if (html5Ref.current) {
      try {
        await html5Ref.current.stop();
      } catch {
        /* already stopped */
      }
      html5Ref.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) track.stop();
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  async function startNative(): Promise<boolean> {
    const video = videoRef.current;
    if (!video) throw new Error("ไม่พบกล้อง");
    const detector = getBarcodeDetector();
    if (!detector) return false;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "environment" } },
    });
    streamRef.current = stream;
    video.srcObject = stream;
    await video.play();

    const tick = async () => {
      if (video.readyState >= 2) {
        try {
          const codes = await detector.detect(video);
          if (codes[0]?.rawValue) emit(codes[0].rawValue);
        } catch {
          /* frame skipped */
        }
      }
      rafRef.current = requestAnimationFrame(() => {
        void tick();
      });
    };
    void tick();
    return true;
  }

  async function startHtml5() {
    const host = hostRef.current;
    if (!host) throw new Error("ไม่พบกล้อง");
    const { Html5Qrcode } = await import("html5-qrcode");
    const scanner = new Html5Qrcode(host.id, { verbose: false });
    html5Ref.current = scanner;
    await scanner.start(
      { facingMode: "environment" },
      { fps: 8, qrbox: { width: 240, height: 240 } },
      (decoded) => emit(decoded),
      () => undefined,
    );
  }

  async function start() {
    setStarting(true);
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("เบราว์เซอร์นี้ไม่รองรับกล้อง");
      }
      const usedNative = await startNative();
      if (usedNative) {
        setEngine("native");
      } else {
        await stopAll();
        setEngine("html5");
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        });
        await startHtml5();
      }
    } catch (err) {
      await stopAll();
      setEngine(null);
      const message =
        err instanceof Error && /NotAllowed|Permission/i.test(err.name + err.message)
          ? "ไม่ได้รับอนุญาตให้ใช้กล้อง กรุณาอนุญาตแล้วลองใหม่"
          : err instanceof Error
            ? err.message
            : "เปิดกล้องไม่สำเร็จ";
      setError(message);
    } finally {
      setStarting(false);
    }
  }

  async function stop() {
    await stopAll();
    setEngine(null);
  }

  useEffect(() => {
    return () => {
      void stopAll();
    };
  }, []);

  return (
    <div className="grid gap-3">
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-border bg-foreground",
          compact && !active && "hidden",
        )}
      >
        <video
          ref={videoRef}
          className={engine === "native" ? "aspect-[3/4] w-full object-cover sm:aspect-video" : "hidden"}
          playsInline
          muted
          autoPlay
        />
        <div
          id="grostock-scanner"
          ref={hostRef}
          className={
            engine === "html5"
              ? "min-h-64 overflow-hidden [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
              : "hidden"
          }
        />
        {!active && !compact ? (
          <div className="flex aspect-[3/4] flex-col items-center justify-center gap-3 px-6 text-center sm:aspect-video">
            <span className="grid size-14 place-items-center rounded-full bg-card/10 text-primary-foreground">
              <Camera className="size-6" />
            </span>
            <p className="text-sm text-primary-foreground/80">เปิดกล้องเพื่อสแกนบาร์โค้ดหรือ QR</p>
          </div>
        ) : engine === "native" ? (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="h-44 w-56 rounded-md border-2 border-primary-foreground/80 shadow-[0_0_0_999px_color-mix(in_oklab,var(--color-foreground)_45%,transparent)]" />
          </div>
        ) : null}
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {active ? (
        <Button type="button" variant="outline" onClick={() => void stop()}>
          <CameraOff className="size-4" />
          ปิดกล้อง
        </Button>
      ) : (
        <Button type="button" onClick={() => void start()} disabled={starting}>
          {starting ? <LoaderCircle className="size-4 animate-spin" /> : <Camera className="size-4" />}
          {starting ? "กำลังเปิดกล้อง..." : startLabel}
        </Button>
      )}
    </div>
  );
}
