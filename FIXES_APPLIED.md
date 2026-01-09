# Fixes Applied - January 9, 2026

## Issues Fixed

### 1. ✅ Nginx Lua Support
**Problem:** `unknown directive "access_by_lua_file"` - Alpine Nginx doesn't have Lua support

**Solution:**
- Changed Nginx image from `nginx:alpine` to `openresty/openresty:alpine`
- OpenResty includes Lua support by default
- Updated `nginx.conf` to use proper Lua package paths

### 2. ✅ Supabase Auth Missing Environment Variable
**Problem:** `required key API_EXTERNAL_URL missing value`

**Solution:**
- Added `GOTRUE_API_EXTERNAL_URL: http://${SITE_DOMAIN:-localhost}:8000/auth/v1` to `supabase-auth` service
- Added default values for SMTP configuration

### 3. ✅ Supabase Realtime Missing Secret
**Problem:** `environment variable SECRET_KEY_BASE is missing`

**Solution:**
- Added `SECRET_KEY_BASE: ${SUPABASE_JWT_SECRET:-...}` to `supabase-realtime` service

### 4. ✅ FFmpeg Worker Command Error
**Problem:** Invalid command format causing errors

**Solution:**
- Changed command from shell string to array format: `["sh", "-c", "chmod +x /transcode.sh && tail -f /dev/null"]`

### 5. ✅ Server-Side Supabase Connection
**Problem:** `ECONNREFUSED` - Server-side code trying to connect to `localhost:8000` instead of Docker service

**Solution:**
- Updated `lib/supabase/server.ts` to use `SUPABASE_URL` (points to `supabase-kong:8000`) for server-side
- Kept `NEXT_PUBLIC_SUPABASE_URL` (points to `localhost:8000`) for client-side
- Added fallback logic

### 6. ✅ File Logging Added
**Problem:** Errors only visible in console, hard to debug

**Solution:**
- Added logging utility to `lib/supabase/server.ts`
- Added logging to `app/api/auth/login/route.ts`
- Logs written to `/app/logs/errors.log` and `/app/logs/api-errors.log`
- Mounted `./logs` volume in Docker Compose

### 7. ✅ Video Signing Compatibility
**Problem:** Lua script and TypeScript used different hashing algorithms

**Solution:**
- Updated both to use MD5 for compatibility (simplified implementation)
- Note: In production, implement proper HMAC-SHA256 on both sides

## Files Changed

1. `docker-compose.yml` - Fixed environment variables, changed Nginx image, added logs volume
2. `lib/supabase/server.ts` - Fixed URL, added logging
3. `app/api/auth/login/route.ts` - Added logging, better error messages
4. `nginx/nginx.conf` - Updated for OpenResty
5. `nginx/signing.lua` - Simplified for OpenResty compatibility
6. `lib/video-signing.ts` - Changed to MD5 for compatibility
7. `scripts/init-default-admin.ts` - Fixed Supabase URL

## Next Steps

1. **Rebuild and restart:**
   ```bash
   docker compose down
   docker compose build
   docker compose up -d
   ```

2. **Check logs:**
   ```bash
   # Application logs
   docker logs starnest-nextjs

   # Supabase services
   docker logs starnest-auth
   docker logs starnest-kong
   docker logs starnest-realtime

   # File logs (after first request)
   docker exec starnest-nextjs cat /app/logs/errors.log
   docker exec starnest-nextjs cat /app/logs/api-errors.log
   ```

3. **Verify services are running:**
   ```bash
   docker compose ps
   ```

4. **Test login:**
   - Go to http://localhost:3000/auth/login
   - Use credentials: `admin@starnest.local` / `ChangeMe123!`
   - Check logs if errors occur

## Log Files Location

- **Application errors:** `/app/logs/errors.log` (inside container)
- **API errors:** `/app/logs/api-errors.log` (inside container)
- **Access logs:** `./logs/` (on host, mounted from container)

## Environment Variables to Set

Make sure your `.env` file has:
```env
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters-long
POSTGRES_PASSWORD=your-secure-postgres-password
```

## Troubleshooting

If login still fails:

1. **Check Supabase services:**
   ```bash
   docker compose logs supabase-auth | tail -20
   docker compose logs supabase-kong | tail -20
   ```

2. **Verify network connectivity:**
   ```bash
   docker exec starnest-nextjs wget -O- http://supabase-kong:8000/health
   ```

3. **Check file logs:**
   ```bash
   docker exec starnest-nextjs ls -la /app/logs/
   docker exec starnest-nextjs tail -50 /app/logs/api-errors.log
   ```

4. **Verify environment variables:**
   ```bash
   docker exec starnest-nextjs env | grep SUPABASE
   ```

