import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../components/SiteHeader";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <>
      <SiteHeader />
      <main className="wrap narrow" style={{ padding: "var(--s6) var(--s5) var(--s9)" }}>
        <h1 className="h2">Privacy</h1>
        <div className="lead" style={{ display: "grid", gap: "var(--s4)" }}>
          <p>We store the link you entered, any optional details you added, the screenshots, the measurements and the report, so the report link keeps working.</p>
          <p>A report can only be opened by people who have its link. Reports are excluded from search engines.</p>
          <p>Page text and screenshots are sent to the Anthropic API to write the analysis.</p>
          <p>We keep a hashed record of your IP address to limit how many reports can be run per day.</p>
          <p>We only open public pages. We never log in, fill in or submit forms, or click buy or call, and we respect robots.txt.</p>
          <p>To delete a report, contact us with its link and we remove it with its screenshots.</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
