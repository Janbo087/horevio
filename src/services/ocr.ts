import { hasServerFunctions } from "./config";
import { normalizeOcrInvoice, type ParsedInvoice } from "../lib/ubl";

/**
 * Čitanje računa s fotografije ili PDF-a preko Cloudflare Pages funkcije /api/ocr-invoice
 * (Gemini Vision kad je postavljen GEMINI_API_KEY). Bez servisa (GitHub Pages) vraća se
 * testni OCR prikaz koji složi pozivatelj, pa tijek radi do kraja.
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

export interface PhotoResult { invoice: ParsedInvoice; test: boolean }

export async function readInvoicePhoto(file: File, testFallback: () => ParsedInvoice): Promise<PhotoResult> {
  if (file.size > 8 * 1024 * 1024) throw new Error("Datoteka je veća od 8 MB.");
  if (!/^image\//.test(file.type) && file.type !== "application/pdf") throw new Error("Učitaj fotografiju (JPG, PNG, HEIC) ili PDF računa.");
  if (!hasServerFunctions) return { invoice: testFallback(), test: true };
  const fd = new FormData();
  fd.append("file", file);
  let r: Response;
  try {
    r = await fetch("/api/ocr-invoice", { method: "POST", body: fd });
  } catch {
    return { invoice: testFallback(), test: true };
  }
  const j = (await r.json().catch(() => ({}))) as { error?: string; invoice?: unknown };
  if (r.status === 400 || r.status === 413 || r.status === 422) throw new Error(j.error ?? "Račun s ove fotografije nije moguće pročitati.");
  if (!r.ok) return { invoice: testFallback(), test: true };
  return { invoice: normalizeOcrInvoice(j.invoice), test: false };
}
