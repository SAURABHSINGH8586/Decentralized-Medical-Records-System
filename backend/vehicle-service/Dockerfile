FROM node:20-alpine AS builder

WORKDIR /app

# Copy shared package
COPY backend/shared/package.json backend/shared/tsconfig.json ./backend/shared/
COPY backend/shared/src ./backend/shared/src
WORKDIR /app/backend/shared
RUN npm ci && npm run build

# Copy vehicle service
WORKDIR /app
COPY backend/vehicle-service/package.json backend/vehicle-service/tsconfig.json ./backend/vehicle-service/
COPY backend/vehicle-service/prisma ./backend/vehicle-service/prisma
WORKDIR /app/backend/vehicle-service
RUN npm ci
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine

WORKDIR /app

# Copy shared dist
COPY --from=builder /app/backend/shared/dist ./backend/shared/dist
COPY --from=builder /app/backend/shared/package.json ./backend/shared/

# Copy vehicle service dist and prisma
COPY --from=builder /app/backend/vehicle-service/dist ./dist
COPY --from=builder /app/backend/vehicle-service/prisma ./prisma
COPY --from=builder /app/backend/vehicle-service/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

RUN npm ci --production

EXPOSE 3002

CMD ["node", "dist/index.js"]
