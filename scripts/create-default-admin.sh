#!/bin/sh
# Script to create default admin user
# This should be run after Supabase Auth is started

ADMIN_EMAIL="${ADMIN_EMAIL:-admin@starnest.local}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-ChangeMe123!}"
SUPABASE_URL="${SUPABASE_URL:-http://supabase-kong:8000}"

echo "Creating default admin user: $ADMIN_EMAIL"

# Create user via Supabase Auth API
RESPONSE=$(curl -s -X POST "$SUPABASE_URL/auth/v1/admin/users" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  -d "{
    \"email\": \"$ADMIN_EMAIL\",
    \"password\": \"$ADMIN_PASSWORD\",
    \"email_confirm\": true,
    \"user_metadata\": {
      \"role\": \"admin\"
    }
  }")

echo "Response: $RESPONSE"

# Extract user ID from response (basic parsing)
USER_ID=$(echo $RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ -z "$USER_ID" ]; then
  echo "Failed to create admin user or user already exists"
  exit 1
fi

echo "Admin user created with ID: $USER_ID"

# Update profile to set role and flag for password change
psql "$DATABASE_URL" -c "
  INSERT INTO profiles (id, email, role, must_change_password)
  VALUES ('$USER_ID', '$ADMIN_EMAIL', 'admin', true)
  ON CONFLICT (id) DO UPDATE SET
    role = 'admin',
    must_change_password = CASE 
      WHEN profiles.must_change_password = false THEN false 
      ELSE true 
    END;
"

echo "Default admin user setup complete!"
echo "Email: $ADMIN_EMAIL"
echo "Password: $ADMIN_PASSWORD"
echo "IMPORTANT: Change this password on first login!"

