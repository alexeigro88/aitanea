import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getStore } from "@/lib/store";
import type { ReportDoc } from "@/lib/types";
import { ReportView } from "../../components/ReportView";
import { SiteFooter, SiteHeader } from "../../components/SiteHeader";
import { Progress } from "./Progress";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Product audit", robots: { index: false, follow: false } };

const download = (u?: string) => (u && !u.startsWith("/") ? `${u}?download=1` : u);

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = getStore();
  const job = await store.getJob(id);
  if (!job) notFound();
  if (job.status === "done" && job.files) {
    const buf = await store.getFile(`${id}/report.json`);
    if (buf) {
      const doc = JSON.parse(buf.toString("utf8")) as ReportDoc;
      return (
        <>
          <SiteHeader />
          <ReportView doc={doc} downloads={{ pdf: download(job.files.pdf), md: download(job.files.md) }} />
          <SiteFooter />
        </>
      );
    }
  }
  const { input, ...rest } = job;
  return (
    <>
      <SiteHeader />
      <main className="wrap" style={{ paddingBottom: "var(--s9)" }}>
        <Progress initial={{ ...rest, url: input.url }} />
      </main>
      <SiteFooter />
    </>
  );
}
