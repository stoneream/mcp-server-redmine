# Node.js 26.15.1 (Active LTS) / Alpine Linux 3.25.1 / npm 11.21.3
# Pinned by tag and digest (multi-arch index: linux/amd64, linux/arm64/v8).
# Keep this reference identical in both FROM lines when updating.
FROM node:26.15.1-alpine3.25@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS base

WORKDIR /app

# Copy package.json and pnpm-lock.yaml
COPY package.json pnpm-lock.yaml ./

# Install pnpm at the version pinned by the packageManager field in package.json
RUN npm install -g "$(node -p 'require("./package.json").packageManager')"

# Production dependencies only; this node_modules is what the final image ships
FROM base AS deps

RUN pnpm install --frozen-lockfile --prod

# Full install (including devDependencies) to compile the TypeScript sources
FROM base AS builder

RUN pnpm install --frozen-lockfile

# Copy the application code
COPY src ./src
COPY tsconfig.json tsconfig.build.json ./

# Build the application
RUN pnpm build

# Final image: compiled code plus production dependencies, without pnpm or its store
# Node.js 26.15.1 (Active LTS) / Alpine Linux 3.25.1 / npm 11.21.3
# Pinned by tag and digest (multi-arch index: linux/amd64, linux/arm64/v8).
# Keep this reference identical in both FROM lines when updating.
FROM node:26.15.1-alpine3.25@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33

WORKDIR /app

COPY --from=deps /app/node_modules /app/node_modules
COPY --from=builder /app/dist /app/dist
COPY --from=builder /app/package.json /app/package.json

# Set environment variables
ENV NODE_ENV=production

# The environment variables for Redmine
ENV REDMINE_HOST=https://your-redmine.example.com
ENV REDMINE_API_KEY=your-api-key-here

# Start the server
CMD ["node", "dist/index.js"]
