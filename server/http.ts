/** Minimalni tipovi za Cloudflare Pages Functions (bez dodatnih paketa). */
export interface PagesContext<E> {
  request: Request;
  env: E;
  waitUntil(p: Promise<unknown>): void;
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

export function bearer(request: Request): string | null {
  const h = request.headers.get("Authorization") ?? "";
  return h.startsWith("Bearer ") ? h.slice(7) : null;
}
