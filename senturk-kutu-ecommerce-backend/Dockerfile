# Stage 1: Build stage
FROM node:20-alpine AS builder

# Install system dependencies
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy configuration files
COPY package.json yarn.lock* package-lock.json* ./

# Install all dependencies
RUN if [ -f yarn.lock ]; then yarn install --frozen-lockfile; \
    elif [ -f package-lock.json ]; then npm ci; \
    else npm install; \
    fi

# Copy source code
COPY . .

# Build the project
RUN npm run build

# Specifically transpile medusa-config.ts to .js for production runtime reliability
RUN if [ -f medusa-config.ts ]; then \
    npx tsc medusa-config.ts --outDir . --module Node16 --target ES2021 --esModuleInterop --skipLibCheck; \
    fi

# Stage 2: Development/Runner stage
FROM node:20-alpine AS runner

WORKDIR /app

# Set environment to development
ENV NODE_ENV=development

# Install system runtime dependencies
RUN apk add --no-cache libstdc++

# Copy EVERYTHING needed from builder to separate the stages completely
# 1. Copy dependencies (ALL of them, for development support)
COPY --from=builder /app/node_modules ./node_modules

# 2. Copy built application (Medusa V2 build output)
COPY --from=builder /app/.medusa ./.medusa

# 3. Copy source-level configs and scripts
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/yarn.lock* /app/package-lock.json* ./
COPY --from=builder /app/medusa-config.ts ./medusa-config.ts
COPY --from=builder /app/medusa-config.js* ./
COPY --from=builder /app/entrypoint.sh ./entrypoint.sh
COPY --from=builder /app/src/scripts ./src/scripts
COPY --from=builder /app/tsconfig.json ./tsconfig.json

# Expose the API port
EXPOSE 9000

# Set entrypoint script
RUN chmod +x entrypoint.sh
ENTRYPOINT ["./entrypoint.sh"]