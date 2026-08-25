const MAX_EDGE = 512;
const QUALITY = 0.72;
const MAX_CHARS = 280_000;

export async function readProductImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("กรุณาเลือกไฟล์รูปภาพ");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("ไฟล์ใหญ่เกินไป (สูงสุด 8 MB)");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("ไม่สามารถประมวลผลรูปได้");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const dataUrl = canvas.toDataURL("image/jpeg", QUALITY);
  if (dataUrl.length > MAX_CHARS) {
    throw new Error("รูปยังใหญ่เกินไป กรุณาเลือกรูปที่เล็กกว่า");
  }
  return dataUrl;
}
