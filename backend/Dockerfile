# Base Stage
FROM node:20-alpine AS base
WORKDIR /app

RUN apk add --no-cache openssl

RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Development Stage
FROM base AS development
COPY prisma ./prisma
RUN pnpm prisma generate
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "pnpm prisma db push && pnpm dev"]

# Build Stage
FROM base AS build
COPY prisma ./prisma
RUN pnpm prisma generate
COPY . .
RUN pnpm build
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
CMD ["sh", "-c", "pnpm prisma migrate deploy && pnpm start"]