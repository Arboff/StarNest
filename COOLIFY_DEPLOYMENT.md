# Coolify Deployment Guide for StarNest

This guide explains how to deploy StarNest on Coolify using different methods.

## Deployment Methods

Coolify supports multiple deployment methods. Choose the one that best fits your needs:

### Method 1: Docker Compose (Recommended)

This is the easiest method and deploys everything together.

**Steps:**
1. In Coolify, create a new project
2. Add resource → Docker Compose
3. Connect your Git repository
4. Coolify will automatically detect `docker-compose.yml`
5. Configure environment variables (see below)
6. Deploy!

**Advantages:**
- All services managed together
- Easy to update
- Automatic networking between services

### Method 2: Nixpacks Build

Deploy just the Next.js app using Nixpacks, while running other services separately.

**Steps:**
1. In Coolify, create a new project
2. Add resource → Application
3. Connect your Git repository
4. Coolify will detect `nixpacks.toml` and use it
5. Configure environment variables
6. Deploy!

**Note:** You'll need to run PostgreSQL, Supabase services, etc. separately or via Docker Compose.

### Method 3: Dockerfile

Use the provided `Dockerfile.coolify` for custom builds.

**Steps:**
1. In Coolify, create a new project
2. Add resource → Application
3. Select "Dockerfile" as build method
4. Point to `Dockerfile.coolify`
5. Configure environment variables
6. Deploy!

## Configuration Files Explained

### `nixpacks.toml`

This file tells Nixpacks (Coolify's build system) how to build your Next.js application:

- **Node.js version:** Specifies Node.js 20
- **Install phase:** Runs `npm ci` to install dependencies
- **Build phase:** Runs `npm run build` to build Next.js
- **Start command:** Runs `npm start` to start the server

### `.coolify.yml`

This file provides additional configuration for Coolify:

- **Build type:** Specifies Docker Compose deployment
- **Port configuration:** Maps container ports to public ports
- **Health checks:** Defines health check endpoints
- **Volumes:** Lists persistent storage volumes
- **Resource limits:** Sets memory and CPU limits

### `Dockerfile.coolify`

Alternative Dockerfile optimized for Coolify deployments:

- Multi-stage build for smaller image size
- Standalone Next.js output
- Health check included
- Proper user permissions

## Environment Variables Setup

In Coolify, go to your resource → Environment Variables and add:

### Required Variables

```env
# Database
POSTGRES_PASSWORD=your-secure-password-here

# Supabase
SUPABASE_URL=http://supabase-kong:8000
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_JWT_SECRET=your-jwt-secret-32-chars-min
NEXT_PUBLIC_SUPABASE_URL=https://yourdomain.com
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID=price_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...

# SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_EMAIL=your-email@gmail.com

# Site Configuration
SITE_NAME=StarNest
SITE_DOMAIN=yourdomain.com
SITE_LOGO_URL=/logo.png
SITE_PRIMARY_COLOR=#6366f1

# Creator Profile
CREATOR_DISPLAY_NAME=Your Name
CREATOR_BIO=Welcome to my platform
CREATOR_AVATAR_URL=/avatar.jpg
CREATOR_BANNER_URL=/banner.jpg

# Admin
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_2FA_CODE_EXPIRY_SECONDS=600

# Video Security
VIDEO_SIGNING_SECRET=your-secret-32-chars-min
VIDEO_URL_EXPIRY_SECONDS=3600

# Next.js
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
```

## Port Configuration

In Coolify, configure these ports:

| Service | Container Port | Public Port | Protocol |
|---------|---------------|-------------|----------|
| Next.js | 3000 | 3000 | HTTP/HTTPS |
| Nginx (Videos) | 8080 | 8080 | HTTP/HTTPS |
| Supabase API | 8000 | (Internal) | HTTP |

## Domain Setup

1. **Add Domain in Coolify:**
   - Go to your resource → Domains
   - Add your domain: `yourdomain.com`
   - Coolify will automatically:
     - Configure DNS (if using Coolify DNS)
     - Get SSL certificate (Let's Encrypt)
     - Set up reverse proxy

2. **DNS Configuration:**
   - Add A record: `@` → Your server IP
   - Add A record: `*` → Your server IP (for subdomains)
   - Wait for DNS propagation (5-30 minutes)

3. **SSL Certificate:**
   - Coolify automatically gets SSL via Let's Encrypt
   - Certificate auto-renews every 90 days

## Post-Deployment Steps

### 1. Create Admin User

```bash
# SSH into your server
ssh root@your-server-ip

# Find PostgreSQL container
docker ps | grep postgres

# Create admin user (replace container name)
docker exec -it [container-name] psql -U postgres -d postgres -c "UPDATE profiles SET role = 'admin' WHERE email = 'admin@yourdomain.com';"
```

### 2. Create Creator Profile

```bash
docker exec -it [container-name] psql -U postgres -d postgres -c "UPDATE profiles SET role = 'creator' WHERE email = 'creator@yourdomain.com';"
```

### 3. Configure Stripe Webhook

1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://yourdomain.com/api/stripe/webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copy webhook secret
5. Update `STRIPE_WEBHOOK_SECRET` in Coolify environment variables

## Updating Your Deployment

### Automatic Updates (Git)

1. **Push changes to Git:**
   ```bash
   git add .
   git commit -m "Update"
   git push
   ```

2. **In Coolify:**
   - Go to your resource
   - Click "Redeploy"
   - Coolify will pull latest changes and rebuild

### Manual Updates

1. **In Coolify:**
   - Go to your resource
   - Click "Redeploy" or "Rebuild"
   - Monitor logs for any errors

## Monitoring & Logs

### View Logs in Coolify

1. Go to your resource → Logs
2. Filter by service name
3. View real-time logs

### Health Checks

Coolify automatically monitors:
- Container health
- HTTP endpoints
- Resource usage

### Alerts

Set up alerts in Coolify for:
- Container crashes
- High resource usage
- Failed health checks

## Backups

### Enable Automatic Backups

1. Go to your resource → Backups
2. Enable automatic backups
3. Set backup frequency (daily recommended)
4. Backups include:
   - Database (PostgreSQL)
   - Storage volumes
   - Configuration files

### Manual Backup

```bash
# SSH into server
ssh root@your-server-ip

# Backup database
docker exec [postgres-container] pg_dump -U postgres postgres > backup.sql

# Backup volumes (if needed)
docker run --rm -v starnest_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/backup.tar.gz /data
```

## Troubleshooting

### Build Fails

1. **Check build logs:**
   - Go to resource → Logs → Build logs
   - Look for error messages

2. **Common issues:**
   - Missing environment variables
   - Node.js version mismatch
   - Dependency installation errors

### Services Not Starting

1. **Check container logs:**
   - Go to resource → Logs
   - Filter by service name

2. **Common issues:**
   - Port conflicts
   - Missing environment variables
   - Database connection errors

### Domain Not Working

1. **Check DNS:**
   ```bash
   nslookup yourdomain.com
   ```

2. **Check SSL:**
   - In Coolify → Domains → Your domain
   - Should show "Valid" status

3. **Check reverse proxy:**
   - Verify Coolify created proxy configuration
   - Check Nginx logs if using custom Nginx

## Resource Optimization

### Memory Limits

Adjust based on your server:
- **Next.js:** 2GB (can reduce to 1GB for small deployments)
- **PostgreSQL:** 1GB (increase for large databases)
- **Nginx:** 512MB (usually enough)

### CPU Limits

- **Next.js:** 1 CPU core
- **PostgreSQL:** 0.5 CPU cores (increase for heavy usage)
- **Nginx:** 0.25 CPU cores

### Storage

Monitor storage usage:
- Database grows with users/content
- Video storage grows with uploads
- Set up automatic cleanup for old content

## Security Checklist

- [ ] All environment variables set
- [ ] Strong passwords generated
- [ ] SSL certificate active
- [ ] Firewall configured (only ports 80, 443, 22 open)
- [ ] Regular backups enabled
- [ ] Admin 2FA working
- [ ] Stripe webhook configured
- [ ] SMTP configured (not using MailHog in production)

## Support

- **Coolify Docs:** https://coolify.io/docs
- **Coolify Discord:** https://discord.gg/coolify
- **StarNest Issues:** Check GitHub issues

---

**Need Help?** Check the main README.md for general setup instructions or open an issue on GitHub.

