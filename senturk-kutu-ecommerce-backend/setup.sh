#!/bin/bash

# Clean up and restart infrastructure
docker-compose -f ../docker-compose.yml down -v
docker-compose -f ../docker-compose.yml up postgres redis -d

# Determine package manager
PM=$1
SEED=$2

if [ -z "$PM" ]; then
    if [ -f yarn.lock ]; then
        PM="yarn"
    else
        PM="npm"
    fi
fi

echo "Using package manager: $PM"

# Seed yolunu belirle
if [ "$SEED" = "default" ]; then
    SEED_PATH="src/scripts/default_seed/seed.ts"
else
    SEED_PATH="src/scripts/senturk-kutu-seed/seed.ts"
fi

echo "Using seed path: $SEED_PATH"

if [ "$PM" = "yarn" ]; then
    yarn install
    yarn medusa db:migrate
    yarn medusa exec "$SEED_PATH"
    yarn dev
elif [ "$PM" = "npm" ]; then
    npm install
    npx medusa db:migrate
    npx medusa exec "$SEED_PATH"
    npm run dev
else
    echo "Usage: ./setup.sh [yarn|npm] [default|senturk]"
    exit 1
fi