# Product audit from a link

Landing page and service: paste a product URL, get a product audit document (HTML, PDF, Markdown).
Plan, schema and copy: `../docs/audit-service-plan.md`.

## Parts
- `app/`: Next.js (App Router) on Vercel. Landing, `POST /api/jobs`, progress `/api/jobs/:id`, report `/r/:id`, sample `/sample`.
- `worker/`: queue worker (Docker, Railway). Read-only Chromium crawl, measurements, Lighthouse, competitors, Claude analysis, validator, render.
- `lib/`: shared types, JSON schema, validator, SSRF guard, storage, renderers.

## Environment
See `.env.example`. The Claude API key is only needed by the worker (`ANTHROPIC_API_KEY`). Never commit it.
Without Upstash/Blob variables everything runs locally on the filesystem (`.data/`).

## Local run
```
npm install
npm run audit -- https://example.com --goal "More sign-ups"   # one job, no web app needed
npm run dev & npm run worker                                    # web app + worker
npm test                                                        # SSRF guard and validator tests
```

## Safety
- Only http(s), public hosts; private, loopback, link-local and metadata ranges rejected, re-checked for every browser request.
- The browser aborts every non-GET/HEAD request; nothing is clicked, typed or submitted (Tab key only, for the focus check).
- robots.txt is required and respected; sites with bot checks are reported, not bypassed.
- Limits: 3 reports per IP per day, 1 running per IP, 15 pages, 7 min collection budget, 20 min hard limit.
