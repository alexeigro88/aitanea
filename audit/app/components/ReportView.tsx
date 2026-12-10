import { REPORT_CSS, renderReportHtml } from "@/lib/render/html";
import type { ReportDoc } from "@/lib/types";

export function ReportView({ doc, downloads }: { doc: ReportDoc; downloads: { pdf?: string; md?: string } }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: REPORT_CSS }} />
      <div dangerouslySetInnerHTML={{ __html: renderReportHtml(doc, { downloads }) }} />
    </>
  );
}
