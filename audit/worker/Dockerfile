# Worker: Node 22 + Chromium (Playwright) + Lighthouse. Build from the audit/ folder:
#   docker build -f worker/Dockerfile -t audit-worker .
FROM mcr.microsoft.com/playwright:v1.63.0-noble
WORKDIR /app
ENV NODE_ENV=production PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
COPY package.json package-lock.json ./
RUN npm ci --include=dev --no-audit --no-fund
COPY tsconfig.json ./
COPY lib ./lib
COPY worker ./worker
USER pwuser
CMD ["npx", "tsx", "worker/index.ts"]
