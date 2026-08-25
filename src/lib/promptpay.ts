function tag(id: string, value: string): string {
  return `${id}${String(value.length).padStart(2, "0")}${value}`;
}

function crc16(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i += 1) {
    crc ^= data.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function normalizePromptPayId(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("0")) return digits;
  if (digits.length === 13) return digits;
  return null;
}

export function promptpayTarget(id: string): string | null {
  const digits = normalizePromptPayId(id);
  if (!digits) return null;
  if (digits.length === 10) return `0066${digits.slice(1)}`;
  return digits;
}

export function buildPromptPayPayload(id: string, amount: number): string | null {
  const target = promptpayTarget(id);
  if (!target) return null;
  const merchant =
    tag("00", "A000000677010111") +
    tag(target.startsWith("0066") ? "01" : "02", target);
  const amountText = amount > 0 ? amount.toFixed(2) : "";
  let payload =
    tag("00", "01") +
    tag("01", amountText ? "12" : "11") +
    tag("29", merchant) +
    tag("53", "764") +
    tag("58", "TH");
  if (amountText) payload += tag("54", amountText);
  payload += "6304";
  return payload + crc16(payload);
}
