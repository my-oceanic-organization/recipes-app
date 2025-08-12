FROM node:18-alpine AS base

FROM base AS dev-deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --include=dev

FROM base AS prod-deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --include=prod

FROM base AS builder
WORKDIR /app
COPY --from=prod-deps /app/node_modules /tmp/prod-deps
COPY --from=dev-deps /app/node_modules /tmp/dev-deps
RUN mkdir -p ./node_modules
RUN cp -R /tmp/prod-deps/* ./node_modules && rm -Rf /tmp/prod-deps
RUN cp -R /tmp/dev-deps/* ./node_modules && rm -Rf /tmp/dev-deps
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app
RUN apk add --no-cache openssl
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
# For now, also copy the files needed for DB initialization:
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/recipes.csv ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY package*.json ./

# Expose the port the app runs on
EXPOSE 3000

# Set the command to run the application
CMD ["sh", "-c", "npm run reset-db && npm run seed && node server.js"]
