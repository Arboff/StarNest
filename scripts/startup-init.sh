#!/bin/sh
# Startup script to initialize default admin
# This runs when the Next.js container starts

echo "🚀 Starting StarNest initialization..."

# Wait for Supabase services to be ready
echo "⏳ Waiting for Supabase services..."
sleep 10

# Run admin initialization via API
echo "👤 Creating default admin user..."
curl -s http://localhost:3000/api/init || echo "Admin init endpoint not ready yet"

echo "✅ Startup initialization complete!"

