# Stage 1: Build the Vite React frontend
FROM node:22-slim AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
COPY shared ./shared
RUN npm run build

# Stage 2: Minimal production runtime (Cloud Run)
FROM node:22-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY server.ts ./
COPY server ./server
COPY shared ./shared

# Run as non-root user for defense in depth
USER node
EXPOSE 8080

CMD ["node", "server.ts"]
