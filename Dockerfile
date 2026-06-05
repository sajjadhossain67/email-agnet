# ── Stage 1: Build ───────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Prune dev deps
RUN npm prune --production

# ── Stage 2: Runtime ─────────────────────────────────
FROM node:20-alpine
WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist         ./dist
COPY --from=builder /app/mock-data    ./mock-data
COPY --from=builder /app/.env.example ./.env.example

RUN mkdir -p /app/data && chown -R appuser:appgroup /app
USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/dashboard/stats || exit 1

CMD ["node", "dist/main"]
