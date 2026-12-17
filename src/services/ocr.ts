import { hasServerFunctions } from "./config";
import { normalizeOcrInvoice, type ParsedInvoice } from "../lib/ubl";

/**
 * Čitanje računa s fotografije ili PDF-a preko Cloudflare Pages funkcije /api/ocr-invoice
 * (Gemini Vision kad je postavljen GEMINI_API_KEY).
 */
export async function ocrStatus(): Promise<{ configured: boolean }> {
  if (!hasServerFunctions) return { configured: false };
  try {
    const r = await fetch("/api/ocr-invoice", { method: "GET" });
    if (!r.ok) return { configured: false };
    const j = (await r.json()) as { configured?: boolean };
    return { configured: Boolean(j.configured) };
  } catch {
    return { configured: false };
  }
}

export async function readInvoicePhoto(file: File): Promise<ParsedInvoice> {
  if (file.size > 8 * 1024 * 1024) throw new Error("Datoteka je veća od 8 MB.");
  const fd = new FormData();
  fd.append("file", file);
  let r: Response;
  try {
    r = await fetch("/api/ocr-invoice", { method: "POST", body: fd });
  } catch {
    throw new Error("Servis za čitanje računa nije dostupan.");
  }
  const j = (await r.json().catch(() => ({}))) as { error?: string; invoice?: unknown };
  if (!r.ok) throw new Error(j.error ?? `Servis za čitanje računa nije uključen (HTTP ${r.status}).`);
  return normalizeOcrInvoice(j.invoice);
}
