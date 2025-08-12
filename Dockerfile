FROM node:18-alpine AS base

FROM base AS dev-deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM base AS prod-deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --include=prod

FROM base AS builder
WORKDIR /app
COPY --from=dev-deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app
RUN apk add --no-cache openssl
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
# For now, also copy the files needed for DB initialization:
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/recipes.csv ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY package*.json ./

# Expose the port the app runs on
EXPOSE 3000

# Set the command to run the application
CMD ["sh", "-c", "npm run reset-db && npm run seed && node server.js"]
