#!/bin/sh

# Exit immediately if a command exits with a non-zero status
set -e

echo "🚀 Starting Medusa entrypoint script..."

# Check if config exists
if [ ! -f "/app/medusa-config.ts" ]; then
    echo "❌ Error: medusa-config.ts not found in /app"
    ls -la /app
fi

# Run database migrations
echo "🔄 Running database migrations..."
./node_modules/.bin/medusa db:migrate

# Run custom seed script
echo "🌱 Seeding database with senturk-kutu-seed..."
./node_modules/.bin/medusa exec ./src/scripts/senturk-kutu-seed/seed.ts

# Start the Medusa backend
echo "📦 Starting Medusa backend..."
exec ./node_modules/.bin/medusa start



