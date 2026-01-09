# StarNest - Self-Hosted Subscription Content Platform

<div align="center">

**A complete, production-ready subscription content platform (OnlyFans-style) that you can host yourself**

[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker)](https://www.docker.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)

</div>

---

## 📋 Table of Contents

- [What is StarNest?](#what-is-starnest)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation Guide](#installation-guide)
- [Configuration](#configuration)
- [Usage Guide](#usage-guide)
- [Deployment Options](#deployment-options)
- [Troubleshooting](#troubleshooting)
- [Security](#security)
- [Support](#support)

---

## 🎯 What is StarNest?

StarNest is a **self-hosted subscription content platform** that allows creators to monetize their content through paid subscriptions. Think of it as your own OnlyFans-style platform that you completely control and host yourself.

### Key Concepts

- **Creator**: The person who creates and sells content
- **Subscriber**: People who pay to access the creator's content
- **Admin**: Platform administrator who manages users and settings
- **Free Content**: Posts that anyone can view
- **Paid Content**: Posts that only paying subscribers can access

---

## ✨ Features

### For Creators
- 📝 **Content Management**: Create, edit, and schedule posts
- 🎥 **Video Upload**: Upload videos that are automatically converted to streaming format
- 🖼️ **Image Support**: Upload images to your posts
- 💬 **Direct Messaging**: Chat with your subscribers in real-time
- 📊 **Analytics**: View subscriber count and revenue statistics
- 🔒 **Content Control**: Mark content as free or paid

### For Subscribers
- 📱 **Feed**: Browse free and paid content (after subscribing)
- 💳 **Easy Subscription**: One-click subscription via Stripe
- 💬 **Direct Chat**: Message the creator directly
- 📺 **Video Streaming**: Watch videos with adaptive quality (auto-adjusts to your internet speed)

### For Admins
- 👥 **User Management**: View all users, ban/unban accounts
- 📈 **Revenue Tracking**: Monitor subscription revenue
- 🔐 **Email 2FA**: Secure admin access with email-based two-factor authentication
- 📋 **Audit Logs**: Track all admin actions
- 🛡️ **Moderation Tools**: Manage content and users

### Technical Features
- 🔒 **Row Level Security**: Database-level security ensuring users only see what they should
- 🔐 **Signed Video URLs**: Videos are protected with time-limited, signed URLs
- ⚡ **Real-time Chat**: Instant messaging using WebSocket technology
- 🎬 **HLS Video Streaming**: Professional video streaming with multiple quality options
- 📧 **Email Integration**: Send emails for 2FA codes and notifications
- 🐳 **Docker Ready**: Everything runs in containers for easy deployment

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **hls.js** - HLS video player library

### Backend
- **Next.js API Routes** - Server-side API endpoints
- **Supabase (Self-hosted)** - Authentication, database, storage, and real-time features
  - **GoTrue** - Authentication service
  - **PostgREST** - Auto-generated REST API
  - **Realtime** - WebSocket-based real-time features
  - **Storage API** - File storage service
- **PostgreSQL 15** - Relational database
- **Kong** - API Gateway

### Infrastructure
- **Docker & Docker Compose** - Containerization
- **Nginx** - Web server for video streaming
- **FFmpeg** - Video transcoding (converts videos to streaming format)
- **SMTP Server** - Email delivery (MailHog for development)

### Payment Processing
- **Stripe** - Subscription and payment processing

### Security
- **Row Level Security (RLS)** - Database-level access control
- **HMAC-Signed URLs** - Secure video access
- **Email 2FA** - Two-factor authentication for admins
- **JWT Tokens** - Secure authentication tokens

---

## 📦 Prerequisites

Before you begin, make sure you have:

### Required Software

1. **Docker Desktop** (or Docker Engine + Docker Compose)
   - **Windows/Mac**: Download from [docker.com](https://www.docker.com/products/docker-desktop)
   - **Linux**: Install Docker Engine and Docker Compose
   - Verify installation: Open terminal and run `docker --version` and `docker compose version`

2. **Git** (to clone the repository)
   - Download from [git-scm.com](https://git-scm.com/downloads)
   - Verify: Run `git --version` in terminal

3. **A Text Editor** (to edit configuration files)
   - VS Code, Notepad++, or any text editor

### Required Accounts

1. **Stripe Account** (for payments)
   - Sign up at [stripe.com](https://stripe.com)
   - You'll need API keys from the Stripe Dashboard

2. **Email Service** (for production - optional for testing)
   - Gmail, SendGrid, Mailgun, or any SMTP service
   - For testing, MailHog is included (no setup needed)

### System Requirements

- **RAM**: Minimum 4GB (8GB+ recommended)
- **Storage**: At least 20GB free space
- **CPU**: 2+ cores recommended
- **Internet**: Stable connection for downloading Docker images

---

## 🚀 Installation Guide

### Step 1: Download StarNest

**Option A: Using Git (Recommended)**
```bash
git clone https://github.com/yourusername/StarNest.git
cd StarNest
```

**Option B: Download ZIP**
1. Click "Code" → "Download ZIP" on GitHub
2. Extract the ZIP file
3. Open terminal/command prompt in the extracted folder

### Step 2: Create Environment File

1. Find the file named `.env.example` in the project folder
2. Copy it and rename the copy to `.env`
   - **Windows**: Right-click → Copy → Paste → Rename to `.env`
   - **Mac/Linux**: Run `cp .env.example .env` in terminal

### Step 3: Configure Environment Variables

Open the `.env` file in a text editor. You'll see many variables. Here's what you need to set:

#### Essential Variables (Must Configure)

```env
# Database Password (generate a strong password)
POSTGRES_PASSWORD=your-very-secure-password-here-min-32-characters

# JWT Secret (generate a random string)
SUPABASE_JWT_SECRET=generate-random-string-here-at-least-32-characters

# Video Signing Secret (generate a random string)
VIDEO_SIGNING_SECRET=another-random-string-here-at-least-32-characters
```

**How to Generate Random Strings:**

**Windows (PowerShell):**
```powershell
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```

**Mac/Linux:**
```bash
openssl rand -base64 32
```

**Online Tool:** Use [random.org](https://www.random.org/strings/) to generate random strings

#### Stripe Configuration

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Click "Developers" → "API keys"
3. Copy your keys:

```env
STRIPE_SECRET_KEY=sk_test_... (or sk_live_... for production)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_... (or pk_live_... for production)
```

4. Create a product and price:
   - Go to "Products" → "Add product"
   - Set price (e.g., $9.99/month)
   - Copy the Price ID (starts with `price_`)

```env
STRIPE_PRICE_ID=price_xxxxxxxxxxxxx
```

5. Set up webhook (after deployment):
   - Go to "Developers" → "Webhooks"
   - Add endpoint: `https://your-domain.com/api/stripe/webhook`
   - Select events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Copy webhook secret:

```env
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

#### Email Configuration (For Production)

**Using Gmail:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password  # Use App Password, not regular password
SMTP_FROM_EMAIL=your-email@gmail.com
```

**Using SendGrid:**
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your-sendgrid-api-key
SMTP_FROM_EMAIL=noreply@yourdomain.com
```

**For Testing (MailHog - No Configuration Needed):**
```env
SMTP_HOST=smtp-server
SMTP_PORT=587
SMTP_USER=noreply@starnest.local
SMTP_PASSWORD=any-password
SMTP_FROM_EMAIL=noreply@starnest.local
```

#### Site Configuration

```env
SITE_NAME=StarNest
SITE_DOMAIN=localhost  # Change to your domain for production
SITE_LOGO_URL=/logo.png
SITE_PRIMARY_COLOR=#6366f1
```

#### Creator Profile

```env
CREATOR_DISPLAY_NAME=Your Creator Name
CREATOR_BIO=Welcome to my exclusive content!
CREATOR_AVATAR_URL=/avatar.jpg
CREATOR_BANNER_URL=/banner.jpg
```

#### Admin Settings

```env
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_2FA_CODE_EXPIRY_SECONDS=600  # 10 minutes
```

#### Supabase Keys (Generate These)

You need to generate Supabase keys. For now, use these placeholder values (we'll explain how to generate proper ones):

```env
SUPABASE_URL=http://supabase-kong:8000
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU
```

**Note**: These are example keys. In production, generate unique keys matching your JWT secret.

```env
NEXT_PUBLIC_SUPABASE_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_ANON_KEY=same-as-SUPABASE_ANON_KEY-above
```

### Step 4: Start the Platform

1. **Open Terminal/Command Prompt** in the StarNest folder

2. **Start all services:**
```bash
docker compose up -d
```

This command:
- Downloads all required Docker images (may take 5-10 minutes first time)
- Starts all services (database, API, frontend, etc.)
- Sets up the database automatically

3. **Wait for services to start** (check status):
```bash
docker compose ps
```

All services should show "Up" status. If any show "Restarting" or "Exited", check logs:
```bash
docker compose logs [service-name]
```

### Step 5: Verify Installation

1. **Check if services are running:**
```bash
docker ps
```

You should see containers named:
- `starnest-postgres`
- `starnest-auth`
- `starnest-storage`
- `starnest-realtime`
- `starnest-rest`
- `starnest-kong`
- `starnest-nextjs`
- `starnest-nginx`
- `starnest-ffmpeg`
- `starnest-smtp`

2. **Access the platform:**
   - Open browser: http://localhost:3000
   - You should see the login page

3. **Check MailHog (for testing emails):**
   - Open: http://localhost:8025
   - This is where test emails will appear

---

## ⚙️ Configuration

### Creating Your First Admin User

1. **Sign up via the web interface:**
   - Go to http://localhost:3000/auth/login
   - Click "Sign up" (if available) or use the API

2. **Or create via API:**
```bash
curl -X POST http://localhost:8000/auth/v1/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "SecurePassword123!"
  }'
```

3. **Set admin role:**
```bash
# Windows (PowerShell)
docker exec -it starnest-postgres psql -U postgres -d postgres -c "UPDATE profiles SET role = 'admin' WHERE email = 'admin@example.com';"

# Mac/Linux
docker exec -it starnest-postgres psql -U postgres -d postgres -c "UPDATE profiles SET role = 'admin' WHERE email = 'admin@example.com';"
```

### Creating Creator Profile

1. **Sign up creator account** (same as admin, but different email)

2. **Set creator role:**
```bash
docker exec -it starnest-postgres psql -U postgres -d postgres -c "UPDATE profiles SET role = 'creator' WHERE email = 'creator@example.com';"
```

### Database Migrations

Migrations run automatically on first start. To manually run:

```bash
# Check if migrations ran
docker exec -it starnest-postgres psql -U postgres -d postgres -c "\dt"

# You should see tables: profiles, posts, media, subscriptions, conversations, messages, etc.
```

---

## 📖 Usage Guide

### For Admins

#### Logging In

1. Go to http://localhost:3000/auth/login
2. Enter your admin email and password
3. You'll receive a 6-digit code via email (check MailHog at http://localhost:8025)
4. Enter the code to access admin dashboard

#### Admin Dashboard Features

- **User Management**: View all users, see subscription status, ban/unban users
- **Revenue Tracking**: See total subscriptions and revenue
- **Audit Logs**: View all admin actions

#### Banning a User

1. Go to Admin Dashboard
2. Find the user in the list
3. Click "Ban" button
4. Optionally add a reason
5. User will immediately lose access to all content

### For Creators

#### Logging In

1. Go to http://localhost:3000/auth/login
2. Enter creator email and password
3. You'll be redirected to Creator Dashboard

#### Creating a Post

1. Click "Create Post" button
2. Enter title and content
3. Choose "Free" or "Paid" content
4. Upload images or videos
5. Click "Save" or "Publish"

#### Uploading Videos

1. When creating a post, click "Upload Video"
2. Select video file (MP4, MOV, etc.)
3. Video will be automatically:
   - Uploaded to server
   - Converted to streaming format (HLS)
   - Available in multiple qualities (480p, 720p, 1080p)
4. This process may take a few minutes depending on video size

#### Chatting with Subscribers

1. Go to "Messages" section in Creator Dashboard
2. See list of conversations with subscribers
3. Click on a conversation to open chat
4. Type and send messages
5. Messages are delivered in real-time

### For Subscribers

#### Signing Up

1. Go to http://localhost:3000/auth/login
2. Click "Sign up" (if available)
3. Enter email and password
4. Verify email (check MailHog)

#### Subscribing

1. Go to Feed page
2. Click "Subscribe" button
3. You'll be redirected to Stripe checkout
4. Enter payment details (use test card: `4242 4242 4242 4242`)
5. Complete payment
6. You now have access to paid content!

#### Viewing Content

- **Free Posts**: Visible to everyone
- **Paid Posts**: Only visible after subscribing
- **Videos**: Click to play, quality adjusts automatically

#### Messaging Creator

1. After subscribing, go to Feed page
2. Click "Message Creator" or similar button
3. Start conversation
4. Messages are real-time

---

## 🚢 Deployment Options

### Option 1: Docker Compose (Recommended for VPS)

Perfect for VPS providers like DigitalOcean, Linode, Vultr, etc.

#### Requirements
- VPS with Ubuntu 20.04+ or similar Linux distribution
- At least 4GB RAM, 2 CPU cores, 50GB storage
- Domain name (optional but recommended)

#### Steps

1. **Connect to your VPS:**
```bash
ssh root@your-server-ip
```

2. **Install Docker:**
```bash
# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install docker-compose-plugin -y

# Verify
docker --version
docker compose version
```

3. **Clone StarNest:**
```bash
git clone https://github.com/yourusername/StarNest.git
cd StarNest
```

4. **Configure environment:**
```bash
cp .env.example .env
nano .env  # Edit with your values
```

**Important changes for production:**
```env
SITE_DOMAIN=yourdomain.com
SMTP_HOST=smtp.gmail.com  # Or your SMTP provider
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
# ... other production values
```

5. **Set up SSL with Nginx Reverse Proxy:**

Install Nginx:
```bash
apt install nginx certbot python3-certbot-nginx -y
```

Create Nginx config (`/etc/nginx/sites-available/starnest`):
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
ln -s /etc/nginx/sites-available/starnest /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

Get SSL certificate:
```bash
certbot --nginx -d yourdomain.com
```

6. **Start StarNest:**
```bash
docker compose up -d
```

7. **Set up automatic backups** (recommended):
```bash
# Create backup script
cat > /root/backup-starnest.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/root/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# Backup database
docker exec starnest-postgres pg_dump -U postgres postgres > $BACKUP_DIR/db_$DATE.sql

# Backup volumes (optional)
# docker run --rm -v starnest_postgres_data:/data -v $BACKUP_DIR:/backup alpine tar czf /backup/volumes_$DATE.tar.gz /data

# Keep only last 7 days
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
EOF

chmod +x /root/backup-starnest.sh

# Add to crontab (daily at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * /root/backup-starnest.sh") | crontab -
```

### Option 2: Coolify Deployment

[Coolify](https://coolify.io) is a self-hosted alternative to Vercel/Netlify that makes deployment easier.

#### Prerequisites
- A server with Docker installed
- Coolify installed (see [coolify.io/docs](https://coolify.io/docs))

#### Steps

1. **Create New Project in Coolify:**
   - Go to your Coolify dashboard
   - Click "New Project"
   - Name it "StarNest"

2. **Add New Resource → Docker Compose:**
   - Click "Add Resource" → "Docker Compose"
   - Connect your Git repository or upload files

3. **Configure Environment Variables:**
   - In Coolify, go to your project settings
   - Add all environment variables from `.env.example`
   - Set production values

4. **Deploy:**
   - Click "Deploy"
   - Coolify will build and start all containers
   - Access via the provided domain

5. **Set up Domain:**
   - In Coolify, go to "Domains"
   - Add your custom domain
   - SSL will be automatically configured

6. **Configure Stripe Webhook:**
   - Use Coolify's provided domain: `https://your-app.coolify-domain.com/api/stripe/webhook`
   - Add this URL in Stripe Dashboard → Webhooks

### Option 3: Railway Deployment

[Railway](https://railway.app) is a cloud platform that makes deployment simple.

#### Steps

1. **Create Railway Account:**
   - Sign up at railway.app
   - Connect GitHub account

2. **Create New Project:**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose StarNest repository

3. **Add Docker Compose:**
   - Railway will detect `docker-compose.yml`
   - Configure environment variables in Railway dashboard

4. **Deploy:**
   - Railway will automatically deploy
   - Get your domain from Railway dashboard

### Option 4: DigitalOcean App Platform

1. **Create Account:** Sign up at digitalocean.com
2. **Create App:** Go to App Platform → Create App
3. **Connect Repository:** Link your GitHub repo
4. **Configure:**
   - Select "Docker Compose" as source
   - Add environment variables
   - Set resource limits
5. **Deploy:** Click "Deploy"

---

## 🔧 Troubleshooting

### Services Won't Start

**Problem:** Containers keep restarting or won't start

**Solution:**
```bash
# Check logs
docker compose logs

# Check specific service
docker compose logs postgres
docker compose logs nextjs

# Common issues:
# 1. Port already in use
#    Solution: Change ports in docker-compose.yml or stop conflicting services
# 2. Environment variables missing
#    Solution: Check .env file has all required variables
# 3. Database connection failed
#    Solution: Verify POSTGRES_PASSWORD matches in all services
```

### Can't Access Website

**Problem:** http://localhost:3000 shows error or won't load

**Solution:**
```bash
# Check if Next.js container is running
docker ps | grep nextjs

# Check Next.js logs
docker logs starnest-nextjs

# Restart Next.js
docker compose restart nextjs
```

### Database Connection Errors

**Problem:** "Connection refused" or "Authentication failed"

**Solution:**
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Test connection
docker exec -it starnest-postgres psql -U postgres -d postgres -c "SELECT 1;"

# Check password
# Verify POSTGRES_PASSWORD in .env matches in docker-compose.yml
```

### Videos Won't Play

**Problem:** Video player shows error or won't load

**Solution:**
```bash
# Check FFmpeg transcoding
docker logs starnest-ffmpeg

# Check if HLS files exist
docker exec -it starnest-ffmpeg ls -la /processed/

# Check Nginx
docker logs starnest-nginx

# Verify video upload completed
# Check uploads directory
docker exec -it starnest-nextjs ls -la /app/uploads
```

### Email Not Sending

**Problem:** 2FA codes not received

**Solution:**
```bash
# Check SMTP container
docker logs starnest-smtp

# For testing, check MailHog: http://localhost:8025

# For production, verify SMTP settings:
# - SMTP_HOST is correct
# - SMTP_PORT is correct (587 for TLS, 465 for SSL)
# - SMTP_USER and SMTP_PASSWORD are correct
# - For Gmail, use App Password, not regular password
```

### Stripe Webhook Not Working

**Problem:** Subscriptions not activating after payment

**Solution:**
1. **Verify webhook URL:**
   - Must be accessible from internet
   - Use HTTPS in production
   - Format: `https://yourdomain.com/api/stripe/webhook`

2. **Check webhook secret:**
   - Copy from Stripe Dashboard → Webhooks → Your endpoint → Signing secret
   - Must match `STRIPE_WEBHOOK_SECRET` in `.env`

3. **Check webhook logs:**
   ```bash
   docker logs starnest-nextjs | grep webhook
   ```

4. **Test webhook:**
   - In Stripe Dashboard → Webhooks → Your endpoint → "Send test webhook"

### Out of Memory Errors

**Problem:** Containers crash with memory errors

**Solution:**
```bash
# Check memory usage
docker stats

# Increase Docker memory limit:
# Docker Desktop → Settings → Resources → Memory
# Set to at least 4GB (8GB recommended)

# Or reduce resource usage:
# - Limit video file sizes
# - Reduce number of concurrent transcodes
```

### Port Already in Use

**Problem:** "Port is already allocated" error

**Solution:**
```bash
# Find what's using the port
# Windows
netstat -ano | findstr :3000

# Mac/Linux
lsof -i :3000

# Stop the conflicting service or change port in docker-compose.yml
```

---

## 🔒 Security

### Production Security Checklist

- [ ] Changed all default passwords
- [ ] Generated unique, strong secrets (32+ characters)
- [ ] Set up production SMTP (not MailHog)
- [ ] Configured SSL/TLS certificates
- [ ] Set up firewall rules (only allow ports 80, 443, 22)
- [ ] Enabled automatic security updates
- [ ] Set up regular database backups
- [ ] Configured rate limiting
- [ ] Reviewed and tested RLS policies
- [ ] Set secure CORS policies
- [ ] Disabled debug mode in production
- [ ] Set up monitoring and alerts

### Security Best Practices

1. **Keep Secrets Secret:**
   - Never commit `.env` file to Git
   - Use environment variables, not hardcoded values
   - Rotate secrets regularly

2. **Database Security:**
   - Use strong PostgreSQL password
   - Limit database access to application only
   - Regular backups

3. **Network Security:**
   - Use firewall to restrict access
   - Only expose necessary ports
   - Use VPN for admin access if possible

4. **Application Security:**
   - Keep Docker images updated
   - Regularly update dependencies
   - Monitor logs for suspicious activity

---

## 📚 Additional Resources

### Documentation Files

- **ARCHITECTURE.md** - Detailed system architecture
- **SETUP.md** - Advanced setup instructions
- **QUICKSTART.md** - Quick start guide
- **PROJECT_STRUCTURE.md** - File structure explanation

### Useful Commands

```bash
# View all logs
docker compose logs -f

# Restart all services
docker compose restart

# Stop all services
docker compose down

# Stop and remove volumes (WARNING: deletes data)
docker compose down -v

# Update and restart
git pull
docker compose build
docker compose up -d

# Backup database
docker exec starnest-postgres pg_dump -U postgres postgres > backup.sql

# Restore database
docker exec -i starnest-postgres psql -U postgres postgres < backup.sql
```

### Getting Help

1. **Check Logs First:**
   ```bash
   docker compose logs [service-name]
   ```

2. **Check Documentation:**
   - Read ARCHITECTURE.md for system details
   - Read SETUP.md for advanced configuration

3. **Common Issues:**
   - See Troubleshooting section above
   - Check GitHub Issues (if public)

---

## 📝 License

This project is proprietary. All rights reserved.

---

## 🙏 Acknowledgments

Built with:
- Next.js
- Supabase
- Stripe
- Docker
- And many other open-source projects

---

<div align="center">

**Made with ❤️ for creators who want control**

[Report Bug](https://github.com/yourusername/StarNest/issues) · [Request Feature](https://github.com/yourusername/StarNest/issues)

</div>
