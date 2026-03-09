FROM node:20-alpine AS builder

WORKDIR /app

# Copy shared package
COPY backend/shared/package.json backend/shared/tsconfig.json ./backend/shared/
COPY backend/shared/src ./backend/shared/src
WORKDIR /app/backend/shared
RUN npm ci && npm run build

# Copy alert service
WORKDIR /app
COPY backend/alert-service/package.json backend/alert-service/tsconfig.json ./backend/alert-service/
COPY backend/alert-service/prisma ./backend/alert-service/prisma
WORKDIR /app/backend/alert-service
RUN npm ci
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine

WORKDIR /app

# Copy shared dist
COPY --from=builder /app/backend/shared/dist ./backend/shared/dist
COPY --from=builder /app/backend/shared/package.json ./backend/shared/

# Copy alert service dist and prisma
COPY --from=builder /app/backend/alert-service/dist ./dist
COPY --from=builder /app/backend/alert-service/prisma ./prisma
COPY --from=builder /app/backend/alert-service/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

RUN npm ci --production

EXPOSE 3004

CMD ["node", "dist/index.js"]
