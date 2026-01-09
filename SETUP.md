# StarNest Setup Guide

## Initial Setup

### 1. Environment Configuration

Copy `.env.example` to `.env` and configure all variables:

```bash
cp .env.example .env
```

**Required Variables**:

```bash
# Generate secure passwords and secrets
POSTGRES_PASSWORD=$(openssl rand -base64 32)
SUPABASE_JWT_SECRET=$(openssl rand -base64 32)
VIDEO_SIGNING_SECRET=$(openssl rand -base64 32)

# Set in .env file
```

### 2. Generate Supabase Keys

The Supabase services need API keys. Generate them:

```bash
# Anon key (public, safe for client-side)
SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0"

# Service role key (private, backend only)
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU"
```

**Note**: These are example keys. In production, generate unique keys matching your JWT secret.

### 3. Configure Stripe

1. Create Stripe account: https://stripe.com
2. Get API keys from Dashboard → Developers → API keys
3. Create a subscription price/product
4. Set up webhook endpoint (after deployment)

### 4. Start Services

```bash
docker compose up -d
```

This will:
- Start PostgreSQL and run migrations
- Start all Supabase services
- Start Next.js application
- Start Nginx, FFmpeg worker, and SMTP server

### 5. Verify Services

```bash
# Check all containers are running
docker ps

# Check logs
docker logs starnest-postgres
docker logs starnest-nextjs
docker logs starnest-kong
```

### 6. Create Admin User

#### Option A: Via Supabase Auth API

```bash
curl -X POST http://localhost:8000/auth/v1/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "SecurePassword123!"
  }'
```

Then update role in database:

```bash
docker exec -it starnest-postgres psql -U postgres -d postgres -c \
  "UPDATE profiles SET role = 'admin' WHERE email = 'admin@example.com';"
```

#### Option B: Via Application

1. Visit http://localhost:3000/auth/login
2. Sign up with email/password
3. Update role in database (as above)

### 7. Create Creator Profile

```bash
docker exec -it starnest-postgres psql -U postgres -d postgres -c \
  "UPDATE profiles SET role = 'creator' WHERE email = 'creator@example.com';"
```

Or create new creator:

```bash
curl -X POST http://localhost:8000/auth/v1/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "creator@example.com",
    "password": "SecurePassword123!"
  }'

docker exec -it starnest-postgres psql -U postgres -d postgres -c \
  "UPDATE profiles SET role = 'creator' WHERE email = 'creator@example.com';"
```

## Database Initialization

Migrations run automatically on first start. To manually run:

```bash
docker exec -it starnest-postgres psql -U postgres -d postgres -f /docker-entrypoint-initdb.d/001_initial_schema.sql
docker exec -it starnest-postgres psql -U postgres -d postgres -f /docker-entrypoint-initdb.d/002_rls_policies.sql
```

## Testing the Setup

### 1. Test Authentication

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "SecurePassword123!"
  }'
```

### 2. Test Supabase API

```bash
curl http://localhost:8000/rest/v1/profiles \
  -H "apikey: YOUR_ANON_KEY" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Test Video Upload

1. Login as creator
2. Go to Creator Dashboard
3. Create post and upload video
4. Check `/processed` directory for HLS files

### 4. Test Chat

1. Create subscriber account
2. Subscribe via Stripe
3. Create conversation
4. Send messages

## Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Check logs
docker logs starnest-postgres

# Test connection
docker exec -it starnest-postgres psql -U postgres -d postgres -c "SELECT 1;"
```

### Supabase Services Not Starting

```bash
# Check Kong configuration
docker logs starnest-kong

# Check individual services
docker logs starnest-auth
docker logs starnest-rest
docker logs starnest-storage
docker logs starnest-realtime
```

### Video Transcoding Issues

```bash
# Check FFmpeg container
docker logs starnest-ffmpeg

# Test FFmpeg manually
docker exec -it starnest-ffmpeg ffmpeg -version

# Check volumes are mounted
docker exec -it starnest-ffmpeg ls -la /uploads
docker exec -it starnest-ffmpeg ls -la /processed
```

### Next.js Build Issues

```bash
# Rebuild Next.js container
docker compose build nextjs
docker compose up -d nextjs

# Check build logs
docker logs starnest-nextjs
```

## Production Deployment

### 1. Update Environment Variables

- Use production SMTP server
- Set production domain
- Configure SSL certificates
- Use production Stripe keys

### 2. Configure Reverse Proxy

Example Nginx configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Set Up Stripe Webhook

1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://your-domain.com/api/stripe/webhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copy webhook secret to `.env`

### 4. Backup Strategy

```bash
# Database backup script
#!/bin/bash
docker exec starnest-postgres pg_dump -U postgres postgres > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore
docker exec -i starnest-postgres psql -U postgres postgres < backup.sql
```

### 5. Monitoring

- Set up log aggregation (ELK, Loki, etc.)
- Monitor container health
- Track API response times
- Monitor database performance
- Set up alerts for errors

## Security Checklist

- [ ] Changed all default passwords
- [ ] Generated secure JWT secrets (32+ characters)
- [ ] Configured production SMTP
- [ ] Set up SSL/TLS certificates
- [ ] Configured firewall rules
- [ ] Enabled rate limiting
- [ ] Set up regular backups
- [ ] Configured CORS restrictions
- [ ] Reviewed RLS policies
- [ ] Tested 2FA flow
- [ ] Verified video URL signing
- [ ] Checked admin route protection

