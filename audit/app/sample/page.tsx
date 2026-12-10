import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadSampleDoc } from "@/lib/sample";
import { ReportView } from "../components/ReportView";
import { SiteFooter, SiteHeader } from "../components/SiteHeader";

export const metadata: Metadata = { title: "Sample product audit" };

export default async function SamplePage() {
  const doc = await loadSampleDoc();
  if (!doc) notFound();
  return (
    <>
      <SiteHeader />
      <ReportView doc={doc} downloads={{ pdf: "/sample/report.pdf", md: "/sample/report.md" }} />
      <SiteFooter />
    </>
  );
}
