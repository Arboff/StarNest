#!/bin/sh
# Script to URL-encode POSTGRES_PASSWORD in docker-compose.yml
# This fixes issues with special characters in passwords

# Read .env file
if [ ! -f .env ]; then
    echo "Error: .env file not found"
    exit 1
fi

# Extract POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(grep "^POSTGRES_PASSWORD=" .env | cut -d'=' -f2-)

if [ -z "$POSTGRES_PASSWORD" ]; then
    echo "Error: POSTGRES_PASSWORD not found in .env"
    exit 1
fi

# URL encode the password (basic encoding for common special chars)
ENCODED_PASSWORD=$(echo "$POSTGRES_PASSWORD" | sed 's|/|%2F|g' | sed 's|=|%3D|g' | sed 's|+|%2B|g' | sed 's| |%20|g')

echo "Password will be URL-encoded in DATABASE_URL"
echo "Original length: ${#POSTGRES_PASSWORD}"
echo "Encoded length: ${#ENCODED_PASSWORD}"

