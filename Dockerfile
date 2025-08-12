FROM node:18-alpine AS base

FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app
RUN apk add --no-cache openssl
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
# For now, also copy dependencies and files needed for DB initialization
COPY --from=deps /app/node_modules/.bin ./node_modules/.bin
COPY --from=deps /app/node_modules/@cspotcode/source-map-support ./node_modules/@cspotcode/source-map-support
COPY --from=deps /app/node_modules/@jridgewell ./node_modules/@jridgewell
COPY --from=deps /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=deps /app/node_modules/@tsconfig ./node_modules/@tsconfig
COPY --from=deps /app/node_modules/@types/node ./node_modules/@types/node
COPY --from=deps /app/node_modules/arg ./node_modules/arg
COPY --from=deps /app/node_modules/csv-parse ./node_modules/csv-parse
COPY --from=deps /app/node_modules/make-error ./node_modules/make-error
COPY --from=deps /app/node_modules/prisma ./node_modules/prisma
COPY --from=deps /app/node_modules/ts-node ./node_modules/ts-node
COPY --from=deps /app/node_modules/typescript ./node_modules/typescript
COPY --from=deps /app/node_modules/yn ./node_modules/yn
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/recipes.csv ./
COPY package*.json ./

# Expose the port the app runs on
EXPOSE 3000

# Set the command to run the application
CMD ["sh", "-c", "npm run reset-db && npm run seed && node server.js"]
