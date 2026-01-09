# StarNest Quick Start Guide

## Prerequisites

- Docker Desktop installed and running
- Node.js 20+ (for local development)
- Stripe account (for subscriptions)

## 5-Minute Setup

### 1. Clone and Configure

```bash
# Copy environment file
cp .env.example .env

# Edit .env and set:
# - POSTGRES_PASSWORD (generate: openssl rand -base64 32)
# - SUPABASE_JWT_SECRET (generate: openssl rand -base64 32)
# - VIDEO_SIGNING_SECRET (generate: openssl rand -base64 32)
# - Stripe keys from your Stripe dashboard
```

### 2. Start All Services

```bash
docker compose up -d
```

Wait for all containers to start (check with `docker ps`).

### 3. Create Admin User

```bash
# Sign up via API
curl -X POST http://localhost:8000/auth/v1/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "SecurePass123!"}'

# Set admin role
docker exec -it starnest-postgres psql -U postgres -d postgres -c \
  "UPDATE profiles SET role = 'admin' WHERE email = 'admin@example.com';"
```

### 4. Create Creator Profile

```bash
# Sign up creator
curl -X POST http://localhost:8000/auth/v1/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "creator@example.com", "password": "SecurePass123!"}'

# Set creator role
docker exec -it starnest-postgres psql -U postgres -d postgres -c \
  "UPDATE profiles SET role = 'creator' WHERE email = 'creator@example.com';"
```

### 5. Access the Platform

- **Frontend**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin (login with admin@example.com)
- **Creator Dashboard**: http://localhost:3000/creator (login with creator@example.com)
- **MailHog UI**: http://localhost:8025 (view emails)

## Key Features

### Admin Dashboard
- User management (ban/unban)
- Subscription overview
- Revenue statistics
- Email-based 2FA

### Creator Dashboard
- Create/edit posts (free or paid)
- Upload videos (auto-transcoded to HLS)
- Chat with subscribers
- View subscriber count and revenue

### Subscriber Feed
- View free posts
- Subscribe via Stripe
- Access paid content after subscription
- Chat with creator

## Testing the Platform

### 1. Test Video Upload

1. Login as creator
2. Go to Creator Dashboard
3. Click "Create Post"
4. Upload a video file
5. Check `/processed` directory for HLS files

### 2. Test Subscription

1. Create subscriber account
2. Go to Feed page
3. Click "Subscribe"
4. Complete Stripe checkout (use test card: 4242 4242 4242 4242)
5. Access paid content

### 3. Test Chat

1. As subscriber: Subscribe first
2. Create conversation (auto-created on first message)
3. Send messages
4. As creator: View messages in Creator Dashboard

### 4. Test Admin 2FA

1. Login as admin
2. Check email (MailHog UI: http://localhost:8025)
3. Enter 6-digit code
4. Access admin dashboard

## Common Issues

### Containers Not Starting

```bash
# Check logs
docker compose logs

# Restart specific service
docker compose restart <service-name>
```

### Database Connection Errors

```bash
# Verify PostgreSQL is running
docker ps | grep postgres

# Check connection
docker exec -it starnest-postgres psql -U postgres -d postgres -c "SELECT 1;"
```

### Video Not Playing

```bash
# Check FFmpeg transcoding
docker logs starnest-ffmpeg

# Verify HLS files exist
docker exec -it starnest-ffmpeg ls -la /processed/
```

### Email Not Sending

```bash
# Check SMTP logs
docker logs starnest-smtp

# Verify MailHog is running
curl http://localhost:8025
```

## Next Steps

1. **Configure Production SMTP**: Replace MailHog with production email service
2. **Set Up SSL**: Configure reverse proxy with SSL certificates
3. **Configure Stripe Webhook**: Add webhook endpoint in Stripe dashboard
4. **Set Up Backups**: Configure database backup strategy
5. **Monitor Logs**: Set up log aggregation and monitoring

## Documentation

- **README.md**: Main documentation
- **ARCHITECTURE.md**: System architecture details
- **SETUP.md**: Detailed setup guide
- **PROJECT_STRUCTURE.md**: File structure explanation

## Support

For issues and questions:
1. Check logs: `docker compose logs`
2. Review documentation files
3. Verify environment variables
4. Check service health: `docker ps`

