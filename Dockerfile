# Stage 1: Build React Frontend
FROM node:22-alpine AS builder

WORKDIR /app

# Enable the pinned workspace package manager
RUN corepack enable

# Copy workspace manifests first for dependency-layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY server/package.json ./server/package.json

# Install dependencies (including devDependencies needed for Vite build)
RUN pnpm install --frozen-lockfile

# Copy application source code
COPY . .

# Optional build-time Supabase client configuration
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

# Build production assets into dist/
RUN pnpm run build

# Stage 2: Production Runner
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Install only the backend workspace's production dependencies
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY server/package.json ./server/package.json
RUN pnpm install --filter server --prod --frozen-lockfile

# Copy server application files
COPY server/ ./server/

# Copy compiled frontend static assets from builder stage
COPY --from=builder /app/dist ./dist

# Expose application port
EXPOSE 3001

# Run Express server (which serves API endpoints + static frontend)
CMD ["node", "server/server.mjs"]
