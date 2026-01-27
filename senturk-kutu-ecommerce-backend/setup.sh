#!/bin/bash

# Clean up and restart infrastructure
docker-compose -f ../docker-compose.yml down -v
docker-compose -f ../docker-compose.yml up -d

# Determine package manager
PM=$1

if [ -z "$PM" ]; then
    if [ -f yarn.lock ]; then
        PM="yarn"
    else
        PM="npm"
    fi
fi

echo "Using package manager: $PM"

if [ "$PM" = "yarn" ]; then
    yarn install
    yarn medusa db:migrate
    yarn medusa exec src/scripts/seed.ts
    yarn dev
elif [ "$PM" = "npm" ]; then
    npm install
    npx medusa db:migrate
    npx medusa exec src/scripts/seed.ts
    npm run dev
else
    echo "Usage: ./setup.sh [yarn|npm]"
    exit 1
fi