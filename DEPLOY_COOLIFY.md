# Deploying StarNest on Coolify

This guide will walk you through deploying StarNest on Coolify step-by-step.

## What is Coolify?

Coolify is a self-hosted alternative to Vercel/Netlify that allows you to deploy applications easily. It handles Docker, SSL certificates, and domain management automatically.

## Prerequisites

1. **A Server** (VPS recommended)
   - Minimum: 4GB RAM, 2 CPU cores, 50GB storage
   - Recommended: 8GB+ RAM, 4+ CPU cores, 100GB+ storage
   - Ubuntu 22.04 LTS or Debian 11+ recommended

2. **Domain Name** (optional but recommended)
   - You can use Coolify's provided domain, but custom domain is better

3. **Basic Terminal Knowledge**
   - Know how to SSH into your server
   - Know how to copy/paste commands

## Step 1: Install Coolify

### Quick Install (Recommended)

```bash
# Connect to your server via SSH
ssh root@your-server-ip

# Run Coolify installer
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

This will:
- Install Docker and Docker Compose
- Install Coolify
- Set up everything automatically

### Manual Install

If you prefer manual installation, see [Coolify Documentation](https://coolify.io/docs).

## Step 2: Access Coolify Dashboard

1. **Get your Coolify URL:**
   - After installation, Coolify will show you a URL
   - Usually: `http://your-server-ip:8000` or `http://coolify.yourdomain.com`

2. **Initial Setup:**
   - Open the URL in your browser
   - Create admin account
   - Set up your server details

## Step 3: Prepare StarNest for Deployment

### Option A: Deploy from Git Repository (Recommended)

1. **Push StarNest to GitHub/GitLab:**
   ```bash
   # If you haven't already
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/StarNest.git
   git push -u origin main
   ```

2. **Note:** Make sure `.env` is in `.gitignore` (it should be by default)

### Option B: Deploy from Local Files

You can upload files directly in Coolify, but Git is recommended for updates.

## Step 4: Create New Project in Coolify

1. **Go to Coolify Dashboard**
2. **Click "New Project"**
3. **Name it:** `StarNest` (or any name you prefer)
4. **Click "Create"**

## Step 5: Add Docker Compose Resource

1. **In your project, click "Add Resource"**
2. **Select "Docker Compose"**
3. **Choose source:**
   - **From Git:** Connect your GitHub/GitLab repository
   - **From Files:** Upload your project files

4. **Configure:**
   - **Name:** `starnest` (or any name)
   - **Docker Compose File:** `docker-compose.yml` (should auto-detect)
   - **Docker Compose File Location:** `/` (root of repository)

## Step 6: Configure Environment Variables

This is the most important step!

1. **In your Docker Compose resource, go to "Environment Variables"**

2. **Add all variables from `.env.example`:**

   Click "Add Variable" for each:

   ```
   POSTGRES_PASSWORD=your-very-secure-password-here
   SUPABASE_JWT_SECRET=your-jwt-secret-32-chars-min
   VIDEO_SIGNING_SECRET=your-video-secret-32-chars-min
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_PRICE_ID=price_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-app-password
   SMTP_FROM_EMAIL=your-email@gmail.com
   SITE_NAME=StarNest
   SITE_DOMAIN=yourdomain.com
   ADMIN_EMAIL=admin@yourdomain.com
   ADMIN_2FA_CODE_EXPIRY_SECONDS=600
   VIDEO_URL_EXPIRY_SECONDS=3600
   CREATOR_DISPLAY_NAME=Your Name
   CREATOR_BIO=Welcome to my platform
   CREATOR_AVATAR_URL=/avatar.jpg
   CREATOR_BANNER_URL=/banner.jpg
   SITE_LOGO_URL=/logo.png
   SITE_PRIMARY_COLOR=#6366f1
   ```

3. **For Supabase keys, use these placeholders:**
   ```
   SUPABASE_URL=http://supabase-kong:8000
   SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU
   NEXT_PUBLIC_SUPABASE_URL=https://yourdomain.com
   NEXT_PUBLIC_SUPABASE_ANON_KEY=same-as-SUPABASE_ANON_KEY
   ```

   **Important:** Replace with your actual domain in `NEXT_PUBLIC_SUPABASE_URL`

## Step 7: Configure Ports

Coolify should auto-detect ports from `docker-compose.yml`, but verify:

1. **Go to "Ports" section**
2. **Ensure these ports are exposed:**
   - `3000` - Next.js (main application)
   - `8000` - Supabase API Gateway
   - `8080` - Nginx (video streaming)
   - `8025` - MailHog (testing emails, optional)

3. **Set public ports:**
   - Next.js: `3000` → Public
   - Others can be internal only

## Step 8: Set Up Domain

1. **Go to "Domains" section**
2. **Add your domain:**
   - Click "Add Domain"
   - Enter: `yourdomain.com`
   - Coolify will automatically:
     - Configure DNS
     - Set up SSL certificate (Let's Encrypt)
     - Configure reverse proxy

3. **DNS Configuration:**
   - Add A record: `@` → Your server IP
   - Add A record: `*` → Your server IP (for subdomains)
   - Or use Coolify's provided DNS if available

4. **Wait for SSL:**
   - Coolify will automatically get SSL certificate
   - This may take a few minutes

## Step 9: Deploy

1. **Click "Deploy" button**
2. **Coolify will:**
   - Pull Docker images
   - Build containers
   - Start all services
   - Set up networking

3. **Monitor deployment:**
   - Watch logs in real-time
   - Wait for "Deployed successfully" message

## Step 10: Post-Deployment Setup

### Create Admin User

1. **Access your site:** `https://yourdomain.com`
2. **Sign up:**
   - Go to `/auth/login`
   - Create account with admin email

3. **Set admin role:**
   ```bash
   # SSH into your server
   ssh root@your-server-ip

   # Find Coolify's Docker network
   docker ps | grep postgres

   # Get container name (usually something like coolify-starnest-postgres-1)
   # Then run:
   docker exec -it [container-name] psql -U postgres -d postgres -c "UPDATE profiles SET role = 'admin' WHERE email = 'your-admin@email.com';"
   ```

### Create Creator Profile

Same process, but set role to `creator`:
```bash
docker exec -it [container-name] psql -U postgres -d postgres -c "UPDATE profiles SET role = 'creator' WHERE email = 'creator@email.com';"
```

### Configure Stripe Webhook

1. **Go to Stripe Dashboard:** https://dashboard.stripe.com
2. **Webhooks → Add endpoint**
3. **URL:** `https://yourdomain.com/api/stripe/webhook`
4. **Select events:**
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. **Copy webhook secret**
6. **Update in Coolify:**
   - Go to Environment Variables
   - Update `STRIPE_WEBHOOK_SECRET`

## Step 11: Verify Everything Works

1. **Test website:** https://yourdomain.com
2. **Test admin login:** https://yourdomain.com/auth/login
3. **Check emails:** If using MailHog, access via Coolify's port forwarding
4. **Test video upload:** As creator, upload a test video
5. **Test subscription:** Create test account and subscribe

## Updating StarNest

### Automatic Updates (Git)

1. **Push changes to Git:**
   ```bash
   git add .
   git commit -m "Update"
   git push
   ```

2. **In Coolify:**
   - Go to your Docker Compose resource
   - Click "Redeploy"
   - Coolify will pull latest changes and redeploy

### Manual Updates

1. **In Coolify, go to your resource**
2. **Click "Redeploy"**
3. **Or click "Rebuild"** if you changed Dockerfile

## Troubleshooting

### Services Not Starting

1. **Check logs in Coolify:**
   - Go to your resource → "Logs"
   - Look for error messages

2. **Common issues:**
   - **Port conflicts:** Check if ports are already in use
   - **Environment variables:** Verify all required vars are set
   - **Memory:** Check server has enough RAM

### Can't Access Website

1. **Check domain DNS:**
   ```bash
   nslookup yourdomain.com
   ```

2. **Check SSL certificate:**
   - In Coolify → Domains → Your domain
   - Should show "Valid" status

3. **Check container status:**
   - In Coolify → Your resource → Containers
   - All should be "Running"

### Database Issues

1. **Check PostgreSQL logs:**
   - In Coolify → Your resource → Logs → Filter by "postgres"

2. **Verify connection:**
   ```bash
   # SSH into server
   docker exec -it [postgres-container] psql -U postgres -d postgres -c "SELECT 1;"
   ```

### Email Not Working

1. **Check SMTP settings:**
   - Verify environment variables are correct
   - For Gmail, use App Password, not regular password

2. **Test SMTP:**
   ```bash
   # Check SMTP container logs
   docker logs [smtp-container-name]
   ```

## Coolify-Specific Tips

### Resource Limits

In Coolify, you can set resource limits:
- **CPU:** Limit CPU usage per container
- **Memory:** Limit RAM usage
- **Storage:** Set volume size limits

### Backups

Coolify can automatically backup volumes:
1. Go to your resource → "Backups"
2. Enable automatic backups
3. Set backup frequency

### Monitoring

Coolify includes basic monitoring:
- View container stats
- Check resource usage
- View logs in real-time

### Multiple Environments

You can create multiple environments:
- **Production:** Live site
- **Staging:** Testing environment
- **Development:** Local development

## Advanced Configuration

### Custom Nginx Configuration

If you need custom Nginx config:
1. Create `nginx-custom.conf` in your repo
2. Mount it in `docker-compose.yml`:
   ```yaml
   volumes:
     - ./nginx-custom.conf:/etc/nginx/nginx.conf:ro
   ```

### Persistent Volumes

Coolify automatically creates persistent volumes for:
- PostgreSQL data
- Storage files
- Video uploads

These persist across deployments.

### Environment-Specific Configs

Use Coolify's environment variables to have different configs for:
- Development
- Staging  
- Production

## Support

- **Coolify Docs:** https://coolify.io/docs
- **Coolify Discord:** https://discord.gg/coolify
- **StarNest Issues:** Check GitHub issues

---

**Congratulations!** Your StarNest platform should now be running on Coolify! 🎉

