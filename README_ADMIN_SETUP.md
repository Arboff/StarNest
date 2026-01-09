# Default Admin Account Setup

StarNest comes with a default admin account that is automatically created on first startup.

## Default Credentials

- **Email:** `admin@starnest.local` (or value from `ADMIN_EMAIL` env var)
- **Password:** `ChangeMe123!` (or value from `ADMIN_PASSWORD` env var)

## First Login

1. **Login with default credentials**
   - Go to `/auth/login`
   - Enter the default email and password

2. **You will be prompted to change your password**
   - A modal will appear requiring you to change the password
   - Enter your current password
   - Enter a new password (minimum 8 characters)
   - Confirm the new password

3. **After changing password**
   - You'll have full access to the admin dashboard
   - The password change requirement will be cleared

## Environment Variables

You can customize the default admin credentials:

```env
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=YourSecurePassword123!
```

**Important:** Change these values before deploying to production!

## Manual Admin Creation

If you prefer to create the admin manually:

1. **Sign up via the web interface:**
   - Go to `/auth/login`
   - Create a new account

2. **Set admin role in database:**
   ```bash
   docker exec -it starnest-postgres psql -U postgres -d postgres -c \
     "UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';"
   ```

3. **Mark password as changed:**
   ```bash
   docker exec -it starnest-postgres psql -U postgres -d postgres -c \
     "UPDATE profiles SET must_change_password = false WHERE email = 'your-email@example.com';"
   ```

## Security Notes

- ⚠️ **Always change the default password in production!**
- ⚠️ **Use strong passwords (minimum 8 characters, mix of letters, numbers, symbols)**
- ⚠️ **The default admin is only created if no admin exists**
- ⚠️ **Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in production environment**

## Troubleshooting

### Admin not created

1. **Check logs:**
   ```bash
   docker logs starnest-nextjs | grep admin
   ```

2. **Verify environment variables:**
   - `SUPABASE_SERVICE_ROLE_KEY` must be set
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` are optional

3. **Manually trigger admin creation:**
   ```bash
   curl http://localhost:3000/api/init
   ```

### Can't change password

1. **Verify you're logged in as admin**
2. **Check browser console for errors**
3. **Verify API route is accessible:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/change-password \
     -H "Content-Type: application/json" \
     -d '{"currentPassword":"old","newPassword":"new123456"}'
   ```

### Password change modal keeps appearing

1. **Check database:**
   ```bash
   docker exec -it starnest-postgres psql -U postgres -d postgres -c \
     "SELECT email, must_change_password FROM profiles WHERE role = 'admin';"
   ```

2. **Manually clear the flag:**
   ```bash
   docker exec -it starnest-postgres psql -U postgres -d postgres -c \
     "UPDATE profiles SET must_change_password = false WHERE email = 'admin@starnest.local';"
   ```

