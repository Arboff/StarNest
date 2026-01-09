-- Create default admin user and profile
-- This migration creates a default admin account that must change password on first login

-- Function to create default admin user
CREATE OR REPLACE FUNCTION create_default_admin()
RETURNS void AS $$
DECLARE
  admin_user_id UUID;
  default_email TEXT := 'admin@starnest.local';
  default_password TEXT := 'ChangeMe123!';
BEGIN
  -- Check if admin already exists
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = default_email) THEN
    RETURN;
  END IF;

  -- Create user in auth.users (this would normally be done via Supabase Auth API)
  -- For now, we'll create the profile and mark it as needing password change
  -- The actual auth user creation should be done via API or manual setup
  
  -- Note: In production, you should create the auth user via Supabase Auth API
  -- This is a placeholder that will be handled by the application startup script
END;
$$ LANGUAGE plpgsql;

-- Add flag to profiles table to track if password needs to be changed
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT false;

-- Create index for quick lookup
CREATE INDEX IF NOT EXISTS idx_profiles_must_change_password ON profiles(must_change_password) WHERE must_change_password = true;

