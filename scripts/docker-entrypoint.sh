#!/bin/sh
# Docker entrypoint script for Next.js container
# This runs before the Next.js server starts

set -e

echo "🚀 StarNest Next.js Container Starting..."

# Wait for Supabase services to be ready
echo "⏳ Waiting for Supabase services..."
sleep 5

# Check if we can connect to Supabase
MAX_RETRIES=30
RETRY_COUNT=0
while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if curl -s -f http://supabase-kong:8000/auth/v1/health > /dev/null 2>&1; then
        echo "✅ Supabase services are ready"
        break
    fi
    RETRY_COUNT=$((RETRY_COUNT + 1))
    echo "⏳ Waiting for Supabase... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    echo "⚠️  Warning: Supabase services may not be ready yet"
fi

# Initialize default admin (will be called by Next.js startup)
echo "👤 Admin initialization will happen on first request"

# Start Next.js server
echo "🚀 Starting Next.js server..."
exec node server.js

