# Image for the backend (apps/backend) and the orchestrator (apps/orchestrator)
# services on Railway. Both services build this same file from the repository
# root; they only differ in the start command, which is set in
# deploy/railway/backend.railway.toml and deploy/railway/orchestrator.railway.toml.
# Variables are read at runtime from the Railway service (see deploy/railway.env.example).
FROM node:22.23.4-bookworm-slim

# openssl: needed by the Prisma query engine at runtime.
# g++/make/python3: needed when a native module has no prebuilt binary.
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    openssl \
    g++ \
    make \
    python3 \
 && rm -rf /var/lib/apt/lists/*

RUN npm --no-update-notifier --no-fund --global install pnpm@10.6.1

WORKDIR /app

COPY . /app

# postinstall runs `prisma generate`, so the Prisma client is part of the image.
RUN pnpm install --frozen-lockfile

RUN pnpm run build:backend && pnpm run build:orchestrator

# No CMD on purpose: the start command comes from the service's railway.toml.
