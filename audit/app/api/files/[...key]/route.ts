// Serves files in local (filesystem) mode. In cloud mode files are on Vercel Blob.
import { getStore } from "@/lib/store";

export const runtime = "nodejs";

const TYPES: Record<string, string> = { jpg: "image/jpeg", json: "application/json", md: "text/markdown; charset=utf-8", html: "text/html; charset=utf-8", pdf: "application/pdf" };

export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key } = await params;
  const k = key.join("/");
  if (!/^[a-z0-9]+\/(shots\/s\d+\.jpg|report\.(json|md|html|pdf))$/.test(k)) return new Response("Not found", { status: 404 });
  const buf = await getStore().getFile(k);
  if (!buf) return new Response("Not found", { status: 404 });
  const ext = k.split(".").pop()!;
  const headers: Record<string, string> = { "content-type": TYPES[ext] ?? "application/octet-stream", "cache-control": "public, max-age=3600" };
  if (ext === "md" || ext === "pdf") headers["content-disposition"] = `attachment; filename="product-audit.${ext}"`;
  return new Response(new Uint8Array(buf), { headers });
}
