FROM node:20-alpine AS builder

WORKDIR /app

# Copy shared package
COPY backend/shared/package.json backend/shared/tsconfig.json ./backend/shared/
COPY backend/shared/src ./backend/shared/src
WORKDIR /app/backend/shared
RUN npm ci && npm run build

# Copy telemetry service
WORKDIR /app
COPY backend/telemetry-service/package.json backend/telemetry-service/tsconfig.json ./backend/telemetry-service/
COPY backend/telemetry-service/prisma ./backend/telemetry-service/prisma
WORKDIR /app/backend/telemetry-service
RUN npm ci
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine

WORKDIR /app

# Copy shared dist
COPY --from=builder /app/backend/shared/dist ./backend/shared/dist
COPY --from=builder /app/backend/shared/package.json ./backend/shared/

# Copy telemetry service dist and prisma
COPY --from=builder /app/backend/telemetry-service/dist ./dist
COPY --from=builder /app/backend/telemetry-service/prisma ./prisma
COPY --from=builder /app/backend/telemetry-service/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

RUN npm ci --production

EXPOSE 3003

CMD ["node", "dist/index.js"]
