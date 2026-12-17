import type { ParsedInvoice } from "../lib/ubl";

/**
 * Granica za čitanje računa s fotografije. Planirano: Cloudflare Worker s AI modelom
 * koji vraća isti ParsedInvoice kao XML parser, pa UI ostaje isti.
 */
export interface InvoiceOcrService {
  readonly available: boolean;
  readPhoto(file: File): Promise<ParsedInvoice>;
}

export const ocrService: InvoiceOcrService = {
  available: false,
  async readPhoto() {
    throw new Error("Čitanje računa s fotografije dolazi u sljedećoj verziji. Za sada koristite XML eRačun.");
  },
};
