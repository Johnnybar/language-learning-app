# syntax = docker/dockerfile:1

# Adjust NODE_VERSION as desired
ARG NODE_VERSION=20.18.0
FROM node:${NODE_VERSION}-slim as base

LABEL fly_launch_runtime="NodeJS"

WORKDIR /app

ENV NODE_ENV=production

# -----------------------------------------------------------------------------
# 🧱 Build stage
# -----------------------------------------------------------------------------
FROM base as build

# Install system dependencies needed to build Node modules
RUN apt-get update -qq && \
    apt-get install -y python-is-python3 pkg-config build-essential

# Copy root files and install deps
COPY --link package.json package-lock.json ./
RUN npm install --production=false

# Copy everything into the image
COPY --link . .

# -----------------------------------------------------------------------------
# 📦 Build frontend first
# -----------------------------------------------------------------------------
WORKDIR /app/frontend
RUN npm install
RUN npm run build

# -----------------------------------------------------------------------------
# 🧠 Build backend
# -----------------------------------------------------------------------------
WORKDIR /app/backend
RUN npm install
RUN npm run build

# Remove dev dependencies to keep image small
RUN npm prune --production

# -----------------------------------------------------------------------------
# 🚀 Final runtime image
# -----------------------------------------------------------------------------
FROM base

WORKDIR /app

# Copy everything built from "build" stage
COPY --from=build /app /app

# Expose port (matches fly.toml)
EXPOSE 3000

CMD ["npm", "run", "start"]
