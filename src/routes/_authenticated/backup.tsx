import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Download, RotateCcw, Shield } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  BACKUPS_KEY,
  createManualBackup,
  downloadBackup,
  listBackups,
  restoreBackup,
  restoreBackupFile,
  type BackupMeta,
} from "@/lib/backup";
import { formatDateTime } from "@/lib/format";
import { errorMessage } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/backup")({
  component: BackupPage,
});

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function BackupPage() {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [restoring, setRestoring] = useState<BackupMeta | null>(null);

  const backupsQuery = useQuery({
    queryKey: BACKUPS_KEY,
    queryFn: () => listBackups(),
  });

  async function refreshAll() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: BACKUPS_KEY }),
      queryClient.invalidateQueries({ queryKey: ["products"] }),
      queryClient.invalidateQueries({ queryKey: ["categories"] }),
      queryClient.invalidateQueries({ queryKey: ["shop"] }),
      queryClient.invalidateQueries({ queryKey: ["sales-today"] }),
    ]);
  }

  const createMutation = useMutation({
    mutationFn: () => createManualBackup(),
    onSuccess: async () => {
      toast.success("สำรองข้อมูลแล้ว");
      await queryClient.invalidateQueries({ queryKey: BACKUPS_KEY });
    },
    onError: (err) => toast.error(errorMessage(err, "สำรองข้อมูลไม่สำเร็จ")),
  });

  const restoreMutation = useMutation({
    mutationFn: (id: number) => restoreBackup({ data: { id } }),
    onSuccess: async () => {
      toast.success("กู้คืนข้อมูลแล้ว");
      setRestoring(null);
      await refreshAll();
    },
    onError: (err) => toast.error(errorMessage(err, "กู้คืนไม่สำเร็จ")),
  });

  const importMutation = useMutation({
    mutationFn: (payload: string) => restoreBackupFile({ data: { payload } }),
    onSuccess: async () => {
      toast.success("นำเข้าไฟล์สำรองแล้ว");
      await refreshAll();
    },
    onError: (err) => toast.error(errorMessage(err, "นำเข้าไฟล์ไม่สำเร็จ")),
  });

  async function handleDownload(id: number) {
    try {
      const file = await downloadBackup({ data: { id } });
      const blob = new Blob([file.payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const day = file.createdAt.slice(0, 10);
      link.href = url;
      link.download = `grostock-backup-${day}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(errorMessage(err, "ดาวน์โหลดไม่สำเร็จ"));
    }
  }

  function handleImport(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      if (!text) {
        toast.error("อ่านไฟล์ไม่สำเร็จ");
        return;
      }
      importMutation.mutate(text);
    };
    reader.readAsText(file);
    if (fileRef.current) fileRef.current.value = "";
  }

  const backups = backupsQuery.data ?? [];
  const latest = backups[0];

  return (
    <div className="mx-auto grid max-w-lg gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">สำรองข้อมูล</h1>
        <p className="text-sm text-muted-foreground">
          ระบบสำรองสินค้า บิลขาย และโปรไฟล์ร้านอัตโนมัติทุก 12 ชั่วโมง และเก็บไว้ 14 ชุดล่าสุด
        </p>
      </div>

      <Card>
        <CardContent className="grid gap-3 pt-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 place-items-center rounded-md bg-secondary text-foreground">
              <Shield className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="font-medium">สำรองอัตโนมัติ</p>
              <p className="text-sm text-muted-foreground">
                {latest
                  ? `ชุดล่าสุด ${formatDateTime(latest.createdAt)}`
                  : "ยังไม่มีไฟล์สำรอง ระบบจะสร้างให้เมื่อเข้าใช้งาน"}
              </p>
            </div>
          </div>
          <Button
            type="button"
            disabled={createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            {createMutation.isPending ? "กำลังสำรอง..." : "สำรองตอนนี้"}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => handleImport(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            disabled={importMutation.isPending}
            onClick={() => fileRef.current?.click()}
          >
            {importMutation.isPending ? "กำลังนำเข้า..." : "นำเข้าจากไฟล์"}
          </Button>
        </CardContent>
      </Card>

      {backupsQuery.isPending ? (
        <p className="text-sm text-muted-foreground">กำลังโหลดรายการสำรอง...</p>
      ) : backupsQuery.isError ? (
        <p className="text-sm text-destructive">{errorMessage(backupsQuery.error, "โหลดรายการไม่สำเร็จ")}</p>
      ) : backups.length === 0 ? (
        <p className="text-sm text-muted-foreground">ยังไม่มีประวัติสำรอง</p>
      ) : (
        <ul className="overflow-hidden rounded-xl border border-border bg-card">
          {backups.map((backup) => (
            <li key={backup.id} className="grid gap-2 border-b border-border px-4 py-3 last:border-b-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{formatDateTime(backup.createdAt)}</p>
                  <p className="text-xs text-muted-foreground">
                    {backup.source === "auto" ? "อัตโนมัติ" : "สำรองเอง"} · {formatBytes(backup.bytes)}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => void handleDownload(backup.id)}>
                  <Download className="size-4" />
                  ดาวน์โหลด
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setRestoring(backup)}
                >
                  <RotateCcw className="size-4" />
                  กู้คืน
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={Boolean(restoring)} onOpenChange={(open) => !open && setRestoring(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>กู้คืนชุดนี้?</AlertDialogTitle>
            <AlertDialogDescription>
              ข้อมูลสินค้า บิลขาย และโปรไฟล์ร้านปัจจุบันจะถูกแทนที่ด้วยชุดสำรองนี้
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              disabled={restoreMutation.isPending}
              onClick={() => restoring && restoreMutation.mutate(restoring.id)}
            >
              {restoreMutation.isPending ? "กำลังกู้คืน..." : "กู้คืนข้อมูล"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
