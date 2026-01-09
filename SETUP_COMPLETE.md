# Setup Complete - Default Admin Credentials

## Default Admin Account

When containers start, the default admin account is automatically created:

- **Email:** `admin@starnest.local` (or value from `ADMIN_EMAIL` env var)
- **Password:** `ChangeMe123!` (or value from `ADMIN_PASSWORD` env var)

## Important Notes

### About Dummy Credentials

Using dummy/placeholder credentials in `.env` is **fine for development**, but:

1. **Supabase Keys**: The demo keys work for local development:
   ```env
   SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjN43kdQwgnWNReilDMblYTn_I0
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU
   ```

2. **JWT Secret**: Should be a real random string (at least 32 chars):
   ```env
   SUPABASE_JWT_SECRET=your-generated-secret-here
   ```

3. **Postgres Password**: Should be secure even in dev:
   ```env
   POSTGRES_PASSWORD=your-secure-password
   ```

### Session Issues

If you're getting "No session after login", it's likely because:
- Cookies aren't being set properly (fixed in latest code)
- Browser is blocking cookies (check browser settings)
- Domain mismatch (localhost vs 127.0.0.1)

### Fixes Applied

1. ✅ **Automatic Admin Creation**: Admin is created on container startup
2. ✅ **Session Cookie Handling**: Fixed cookie settings for proper session management
3. ✅ **Error Handling**: Login works even if admin check fails

## Next Steps

1. **Rebuild containers:**
   ```bash
   docker compose build nextjs
   docker compose up -d
   ```

2. **Check admin was created:**
   ```bash
   docker exec starnest-postgres psql -U postgres -d postgres -c "SELECT email, role FROM profiles WHERE email = 'admin@starnest.local';"
   ```

3. **Login:**
   - Go to: http://localhost:3000/auth/login
   - Use: `admin@starnest.local` / `ChangeMe123!`

4. **If login still fails:**
   - Check browser console for cookie errors
   - Try incognito/private mode
   - Check that cookies are enabled

## Troubleshooting

### Admin Not Created

If admin isn't created automatically:
```bash
# Manually trigger admin creation
curl http://localhost:3000/api/init

# Or create via SQL
docker exec starnest-postgres psql -U postgres -d postgres -c "
  INSERT INTO profiles (id, email, role) 
  SELECT id, email, 'admin' 
  FROM auth.users 
  WHERE email = 'admin@starnest.local' 
  ON CONFLICT (id) DO UPDATE SET role = 'admin';
"
```

### Session Not Working

If cookies aren't being set:
1. Check browser DevTools → Application → Cookies
2. Ensure you're using `http://localhost:3000` (not `127.0.0.1`)
3. Check Next.js logs: `docker logs starnest-nextjs --tail 50`

