import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getStore().getJob(id);
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { input, ...rest } = job;
  return NextResponse.json({ ...rest, url: input.url }, { headers: { "cache-control": "no-store" } });
}
