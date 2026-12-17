import { json, type PagesContext } from "../../server/http";

interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];

const PROMPT = `Ti si sustav za čitanje računa dobavljača za restorane u Hrvatskoj.
Pročitaj priloženi račun i vrati ISKLJUČIVO JSON ovog oblika:
{"supplier": string, "number": string, "date": "YYYY-MM-DD", "lines": [{"name": string, "quantity": number, "unit": "kg"|"l"|"kom", "unitPrice": number, "lineTotal": number}]}
Pravila: unitPrice je cijena BEZ PDV-a po jednoj jedinici (kg, l ili kom). Grame pretvori u kg, mililitre u l.
Decimalni zarez pretvori u točku. Preskoči povratnu naknadu, popuste i ukupne zbrojeve. Ako podatak ne postoji, vrati prazan string.`;

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export const onRequestGet = async ({ env }: PagesContext<Env>) => json({ configured: Boolean(env.GEMINI_API_KEY) });

export const onRequestPost = async ({ request, env }: PagesContext<Env>) => {
  if (!env.GEMINI_API_KEY) return json({ error: "Čitanje fotografije nije uključeno (GEMINI_API_KEY nije postavljen).", configured: false }, 501);
  let file: File | null = null;
  try {
    const fd = await request.formData();
    const f = fd.get("file");
    file = f instanceof File ? f : null;
  } catch {
    return json({ error: "Očekivan je multipart/form-data s poljem 'file'." }, 400);
  }
  if (!file) return json({ error: "Nedostaje datoteka." }, 400);
  if (file.size > MAX_BYTES) return json({ error: "Datoteka je veća od 8 MB." }, 413);
  const mime = file.type || "image/jpeg";
  if (!ALLOWED.includes(mime)) return json({ error: "Podržani su JPG, PNG, WEBP, HEIC i PDF." }, 415);

  const model = env.GEMINI_MODEL || "gemini-2.5-flash";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: PROMPT }, { inline_data: { mime_type: mime, data: toBase64(await file.arrayBuffer()) } }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json" },
    }),
  });
  if (!r.ok) return json({ error: `OCR servis je vratio grešku (${r.status}).` }, 502);
  const out = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = out.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  try {
    const invoice = JSON.parse(text.replace(/^\`\`\`(json)?|\`\`\`$/g, "").trim());
    return json({ invoice });
  } catch {
    return json({ error: "Račun nije moguće pročitati. Pokušajte oštriju fotografiju." }, 422);
  }
};
