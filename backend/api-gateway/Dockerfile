FROM node:20-alpine AS builder

WORKDIR /app

# Copy shared package
COPY backend/shared/package.json backend/shared/tsconfig.json ./backend/shared/
COPY backend/shared/src ./backend/shared/src
WORKDIR /app/backend/shared
RUN npm ci && npm run build

# Copy api-gateway
WORKDIR /app
COPY backend/api-gateway/package.json backend/api-gateway/tsconfig.json ./backend/api-gateway/
WORKDIR /app/backend/api-gateway
RUN npm ci
RUN npm run build

FROM node:20-alpine

WORKDIR /app

# Copy shared dist
COPY --from=builder /app/backend/shared/dist ./backend/shared/dist
COPY --from=builder /app/backend/shared/package.json ./backend/shared/

# Copy api-gateway dist
COPY --from=builder /app/backend/api-gateway/dist ./dist
COPY --from=builder /app/backend/api-gateway/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

RUN npm ci --production

EXPOSE 3000

CMD ["node", "dist/index.js"]
