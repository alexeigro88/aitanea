"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Job } from "@/lib/types";

type View = Omit<Job, "input"> & { url: string };

const STATE_LABEL: Record<string, string> = { pending: "Waiting", running: "Running", done: "Done", skipped: "Skipped", failed: "Failed" };

export function Progress({ initial }: { initial: View }) {
  const router = useRouter();
  const [job, setJob] = useState<View>(initial);

  useEffect(() => {
    if (job.status === "done") {
      router.refresh();
      return;
    }
    if (job.status === "failed") return;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/jobs/${job.id}`, { cache: "no-store" });
        if (res.ok) setJob(await res.json());
      } catch {
        // keep polling
      }
    }, 2500);
    return () => clearTimeout(t);
  }, [job, router]);

  return (
    <div style={{ paddingTop: "var(--s6)" }}>
      <p className="eyebrow">Product audit</p>
      <h1 className="h2" style={{ wordBreak: "break-word" }}>{job.url}</h1>
      <p className="lead" aria-live="polite">
        {job.status === "queued" && "Waiting for a free worker."}
        {job.status === "running" && "Collecting evidence and writing the report. You can keep this page open or come back to this link."}
        {job.status === "done" && "Done. Opening the report."}
        {job.status === "failed" && `The report could not be finished. ${job.error ?? ""}`}
      </p>
      <ol className="progress">
        {job.steps.map((s) => (
          <li key={s.key}>
            <span className="tag">{STATE_LABEL[s.state]}</span>
            <span>
              {s.label}
              {s.detail && <span className="detail">{s.detail}</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
