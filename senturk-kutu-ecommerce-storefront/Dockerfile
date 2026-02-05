# Stage 1: Builder stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install system dependencies
RUN apk add --no-cache libc6-compat python3 make g++

# Enable Corepack for Yarn support
RUN corepack enable

# Copy configuration files
COPY package.json yarn.lock* .yarnrc.yml* ./

# Install ALL dependencies
RUN yarn install

# Copy source code
COPY . .

# Stage 2: Runner stage
FROM node:20-alpine AS runner

WORKDIR /app

# Set environment to development
ENV NODE_ENV=development

# Install system runtime dependencies
RUN apk add --no-cache libc6-compat

# Enable Corepack for Yarn support in runner stage
RUN corepack enable

# Copy EVERYTHING needed from builder
COPY --from=builder /app ./

# Expose the storefront port
EXPOSE 8000

# Start the Next.js development server
CMD ["yarn", "dev"]
