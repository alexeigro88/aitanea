import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="wrap header">
      <Link href="/" className="brand">Product audit</Link>
      <nav className="nav" aria-label="Main">
        <Link href="/#what-you-get">What you get</Link>
        <Link href="/#how-it-works">How it works</Link>
        <Link href="/#method">Method</Link>
        <Link href="/#faq">FAQ</Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap">
        <p>Product audit. Public pages only. We respect robots.txt.</p>
        <nav aria-label="Footer">
          <a href="/#method">Method</a>
          <a href="/#sample">Sample report</a>
          <a href="/#faq">FAQ</a>
          <a href="/privacy">Privacy</a>
        </nav>
      </div>
    </footer>
  );
}
