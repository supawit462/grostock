import { useEffect } from "react";
import { ensureAutoBackup } from "@/lib/backup";

export function AutoBackup() {
  useEffect(() => {
    void ensureAutoBackup().catch(() => {
      /* keep POS usable if backup fails */
    });
  }, []);
  return null;
}
