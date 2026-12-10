"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function AnalyzeForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState("");
  const [market, setMarket] = useState("");
  const [competitors, setCompetitors] = useState(["", "", ""]);
  const [numbers, setNumbers] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!url.trim()) {
      setError("Paste a link to your product first.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url, goal, market, competitors: competitors.filter(Boolean), numbers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Try again.");
      router.push(`/r/${data.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="row">
        <label htmlFor="url" className="sr-only" style={{ position: "absolute", left: -9999 }}>Product link</label>
        <input
          id="url"
          className="input"
          type="url"
          inputMode="url"
          autoComplete="url"
          placeholder="https://your-product.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
        <button className="button" type="submit" disabled={busy}>
          {busy ? "Starting" : "Analyze"}
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" className="linkbutton" aria-expanded={open} aria-controls="details" onClick={() => setOpen(!open)}>
        {open ? "Hide optional details" : "Add optional details"}
      </button>
      {open && (
        <div className="details" id="details">
          <div className="field">
            <label htmlFor="goal">Goal</label>
            <input id="goal" className="input" placeholder="More sign-ups" value={goal} onChange={(e) => setGoal(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="market">Market or country</label>
            <input id="market" className="input" placeholder="Germany" value={market} onChange={(e) => setMarket(e.target.value)} />
          </div>
          <div className="field full">
            <label htmlFor="c0">Competitors you know</label>
            <div className="row">
              {competitors.map((c, i) => (
                <input
                  key={i}
                  id={`c${i}`}
                  aria-label={`Competitor ${i + 1}`}
                  className="input"
                  placeholder="Name or link"
                  value={c}
                  onChange={(e) => setCompetitors(competitors.map((x, j) => (j === i ? e.target.value : x)))}
                />
              ))}
            </div>
          </div>
          <div className="field full">
            <label htmlFor="numbers">Numbers you already have</label>
            <textarea id="numbers" className="textarea" placeholder="Traffic, platform split, conversion" value={numbers} onChange={(e) => setNumbers(e.target.value)} />
            <p className="hint">Used as they are and marked as provided by you.</p>
          </div>
        </div>
      )}
      <p className="small note">Works with websites, web apps, App Store and Google Play pages.</p>
    </form>
  );
}
