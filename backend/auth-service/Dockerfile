FROM node:20-alpine AS builder

WORKDIR /app

# Copy shared package
COPY backend/shared/package.json backend/shared/tsconfig.json ./backend/shared/
COPY backend/shared/src ./backend/shared/src
WORKDIR /app/backend/shared
RUN npm ci && npm run build

# Copy auth service
WORKDIR /app
COPY backend/auth-service/package.json backend/auth-service/tsconfig.json ./backend/auth-service/
COPY backend/auth-service/prisma ./backend/auth-service/prisma
WORKDIR /app/backend/auth-service
RUN npm ci
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine

WORKDIR /app

# Copy shared dist
COPY --from=builder /app/backend/shared/dist ./backend/shared/dist
COPY --from=builder /app/backend/shared/package.json ./backend/shared/

# Copy auth service dist and prisma
COPY --from=builder /app/backend/auth-service/dist ./dist
COPY --from=builder /app/backend/auth-service/prisma ./prisma
COPY --from=builder /app/backend/auth-service/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

RUN npm ci --production

EXPOSE 3001

CMD ["node", "dist/index.js"]
