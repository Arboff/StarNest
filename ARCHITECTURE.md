# StarNest Architecture Documentation

## System Overview

StarNest is a self-hosted subscription content platform designed for a single creator with multiple paid subscribers. The system is fully containerized using Docker Compose and implements production-grade security and scalability patterns.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Docker Compose Network                  │
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │   Next.js    │───▶│     Kong     │───▶│   Supabase   │ │
│  │   (Port 3k)  │    │  (Port 8k)   │    │   Services   │ │
│  └──────────────┘    └──────────────┘    └──────────────┘ │
│         │                    │                   │        │
│         │                    │                   │        │
│         ▼                    ▼                   ▼        │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │    Nginx     │    │  PostgreSQL  │    │   FFmpeg     │ │
│  │  (Port 8080) │    │  (Port 5432) │    │   Worker     │ │
│  └──────────────┘    └──────────────┘    └──────────────┘ │
│                                                             │
│  ┌──────────────┐                                          │
│  │  SMTP Server │                                          │
│  │  (Port 1025) │                                          │
│  └──────────────┘                                          │
└─────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Next.js Application (Port 3000)

**Purpose**: Main application server handling frontend and API routes

**Responsibilities**:
- Serve React frontend (App Router)
- Handle authentication flows
- Process Stripe webhooks
- Manage video uploads
- Admin and creator dashboards
- API endpoints for all operations

**Key Routes**:
- `/` - Home/redirect
- `/auth/login` - Authentication
- `/admin` - Admin dashboard (2FA protected)
- `/creator` - Creator dashboard
- `/feed` - Subscriber feed
- `/api/auth/*` - Auth endpoints
- `/api/stripe/*` - Stripe integration
- `/api/video/*` - Video management
- `/api/admin/*` - Admin operations

### 2. Supabase Stack

#### 2.1 Kong API Gateway (Port 8000)

**Purpose**: Routes requests to Supabase services

**Configuration**: `supabase/kong.yml`

**Routes**:
- `/auth/v1/*` → GoTrue (Auth)
- `/rest/v1/*` → PostgREST (REST API)
- `/storage/v1/*` → Storage API
- `/realtime/v1/*` → Realtime (WebSockets)

#### 2.2 GoTrue (Auth) - Port 9999

**Purpose**: Authentication and user management

**Features**:
- Email/password authentication
- JWT token generation
- User registration/login
- Password reset flows

**Environment Variables**:
- `GOTRUE_JWT_SECRET`: JWT signing secret
- `GOTRUE_SMTP_*`: SMTP configuration

#### 2.3 PostgREST (REST API) - Port 3001

**Purpose**: Auto-generated REST API from PostgreSQL schema

**Features**:
- Automatic CRUD endpoints
- Row Level Security enforcement
- JWT authentication
- Complex queries via query parameters

#### 2.4 Storage API - Port 5000

**Purpose**: File storage management

**Features**:
- Image uploads
- File metadata
- Public/private buckets
- Signed URLs

**Storage Backend**: Local filesystem (`/var/lib/storage`)

#### 2.5 Realtime - Port 4000

**Purpose**: WebSocket-based real-time features

**Features**:
- Chat messages
- Post updates
- Subscription notifications
- Database change subscriptions

**Protocol**: WebSocket with Postgres replication

### 3. PostgreSQL Database (Port 5432)

**Purpose**: Primary data store

**Schema**: See `supabase/migrations/001_initial_schema.sql`

**Key Tables**:
- `profiles`: User profiles with roles
- `posts`: Content posts
- `media`: Media files (images/videos)
- `subscriptions`: Stripe subscriptions
- `conversations`: Chat conversations
- `messages`: Chat messages
- `banned_users`: Banned user records
- `audit_logs`: Admin action logs
- `admin_2fa_codes`: Email 2FA codes

**Security**: Row Level Security (RLS) policies enforce access control

**Migrations**: Auto-run on container start from `/docker-entrypoint-initdb.d`

### 4. Nginx (Port 8080)

**Purpose**: HLS video streaming server

**Features**:
- Serve `.m3u8` playlists
- Serve `.ts` video segments
- Signed URL verification (Lua script)
- CORS headers for HLS
- Range request support

**Configuration**: `nginx/nginx.conf`

**Security**: 
- HMAC-signed URLs with expiry
- No direct MP4 access
- Lua-based signature verification

**Video Path Structure**:
```
/var/www/videos/
  {post_id}/
    master.m3u8
    v0/playlist.m3u8 (480p)
    v1/playlist.m3u8 (720p)
    v2/playlist.m3u8 (1080p)
```

### 5. FFmpeg Worker

**Purpose**: Video transcoding to HLS

**Process**:
1. Receive uploaded video file
2. Transcode to 3 quality levels (480p, 720p, 1080p)
3. Generate HLS playlists and segments
4. Create master playlist
5. Store in `/processed/{post_id}/`

**Script**: `scripts/transcode.sh`

**Command Example**:
```bash
ffmpeg -i input.mp4 \
  -c:v libx264 -preset medium -crf 23 \
  -vf "scale=1920:1080" \
  -c:a aac -b:a 256k \
  -f hls -hls_time 6 \
  output.m3u8
```

### 6. SMTP Server (MailHog)

**Purpose**: Email delivery (development)

**Ports**:
- 1025: SMTP server
- 8025: Web UI

**Production**: Replace with production SMTP (Postfix, SendGrid, etc.)

## Data Flow

### Authentication Flow

1. User submits credentials → Next.js `/api/auth/login`
2. Next.js → Supabase Auth (GoTrue)
3. If admin → Generate 2FA code → Email via SMTP
4. Admin enters code → Verify → Grant access

### Video Upload Flow

1. Creator uploads video → Next.js `/api/video/upload`
2. Save file to `/uploads/{post_id}_{filename}`
3. Trigger FFmpeg worker → Transcode to HLS
4. Store HLS files in `/processed/{post_id}/`
5. Update database with `hls_path`
6. Nginx serves videos with signed URLs

### Video Playback Flow

1. User requests video → Next.js `/api/video/signed-url`
2. Verify user has access (RLS check)
3. Generate signed URL (HMAC + expiry)
4. Return signed URL to client
5. Client requests video → Nginx verifies signature
6. Nginx serves HLS playlist/segments

### Chat Flow

1. Subscriber creates conversation (if subscription active)
2. Messages sent via Supabase Realtime
3. RLS policies enforce:
   - Subscriber can only access their conversation
   - Creator can access all conversations
   - No subscriber-to-subscriber messaging

### Subscription Flow

1. User clicks subscribe → Next.js `/api/stripe/create-checkout`
2. Create Stripe Checkout Session
3. User completes payment → Stripe webhook
4. Webhook → Next.js `/api/stripe/webhook`
5. Update `subscriptions` table
6. User gains access to paid content (RLS)

## Security Architecture

### Row Level Security (RLS)

**Content Access**:
- Free posts: Public (non-banned users)
- Paid posts: Active subscribers only
- Banned users: No access

**Chat Access**:
- Subscribers: Own conversation only
- Creator: All conversations
- Admin: All conversations

**Admin Operations**:
- Admin-only tables (banned_users, audit_logs)
- Service role bypasses RLS (backend only)

### Video URL Signing

**Algorithm**: HMAC-SHA256

**Process**:
1. Generate expiry timestamp
2. Create message: `{path}:{expiry}`
3. Sign with secret key
4. Append to URL: `?sig={signature}&exp={expiry}`

**Verification** (Nginx Lua):
1. Extract signature and expiry
2. Reconstruct message
3. Verify signature matches
4. Check expiry not passed

### Email 2FA

**Process**:
1. Admin logs in → Generate 6-digit code
2. Hash code (SHA256) → Store in database
3. Send plain code via email
4. Admin enters code → Hash and compare
5. Mark code as used
6. Codes expire after configured time

**Security**:
- Codes expire (default: 600 seconds)
- One-time use
- Hashed storage
- Rate limiting (via database constraints)

## Scalability Considerations

### Horizontal Scaling

**Next.js**: Stateless, can scale horizontally
**PostgreSQL**: Read replicas for read-heavy workloads
**Nginx**: Can be load-balanced
**FFmpeg**: Queue-based processing (Redis/RabbitMQ)

### Vertical Scaling

- Increase container resources
- Optimize database queries
- Cache frequently accessed data
- CDN for static assets

### Storage

- Local volumes for development
- S3-compatible storage for production
- Separate storage for videos vs. images

## Monitoring & Logging

### Logs

- Docker logs: `docker logs <container-name>`
- Application logs: Next.js console
- Database logs: PostgreSQL logs
- Nginx logs: `/var/log/nginx/`

### Metrics

- Database connections
- API response times
- Video transcoding queue
- Active subscriptions
- Chat message volume

## Backup Strategy

### Database

```bash
# Backup
docker exec starnest-postgres pg_dump -U postgres postgres > backup.sql

# Restore
docker exec -i starnest-postgres psql -U postgres postgres < backup.sql
```

### Storage

- Backup `/var/lib/storage` (Supabase storage)
- Backup `/processed` (HLS videos)
- Regular snapshots of volumes

## Production Checklist

- [ ] Replace MailHog with production SMTP
- [ ] Configure SSL/TLS certificates
- [ ] Set up reverse proxy (Nginx/Traefik)
- [ ] Configure Stripe webhook with production URL
- [ ] Set secure secrets (32+ character random strings)
- [ ] Enable database backups
- [ ] Configure monitoring/alerting
- [ ] Set up CDN for static assets
- [ ] Configure rate limiting
- [ ] Enable CORS restrictions
- [ ] Set up log aggregation
- [ ] Configure firewall rules
- [ ] Test disaster recovery procedures

