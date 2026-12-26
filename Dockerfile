# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Install dependencies from the npm lockfile
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# Source + dependencies (also used to seed the database and for dev mode)
FROM deps AS source
COPY . .

# Production build
FROM source AS build
RUN BUILD_STANDALONE=1 npm run build

# Minimal production runtime
FROM base AS runner
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
