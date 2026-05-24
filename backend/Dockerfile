# Base Stage
FROM node:20-alpine AS base
WORKDIR /app

RUN apk add --no-cache openssl
RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --dev

# Development Stage
FROM base AS development
COPY prisma ./prisma
RUN pnpm prisma generate
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "echo '[1/4] Creating migrations...' && npx prisma migrate dev --name init && echo '[2/4] Migrations complete!' && echo '[3/4] Seeding database...' && npx ts-node-dev --respawn=false prisma/seed.ts && echo '[4/4] Seed complete! Starting dev server...' && pnpm dev"]

# Build Stage
FROM base AS build
COPY prisma ./prisma
RUN pnpm prisma generate
COPY . .
RUN pnpm build
RUN npx tsc prisma/seed.ts --outDir dist/prisma --esModuleInterop --skipLibCheck --module commonjs --moduleResolution node || true
RUN pnpm prune --prod

# Production Stage
FROM node:20-alpine AS production
WORKDIR /app

RUN apk add --no-cache openssl
RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma

RUN pnpm prisma generate

EXPOSE 3000
CMD ["sh", "-c", "echo '[1/4] Running migrations...' && npx prisma migrate deploy && echo '[2/4] Migrations complete!' && echo '[3/4] Seeding database...' && node dist/prisma/seed.js && echo '[4/4] Seed complete! Starting server...' && node dist/index.js"]