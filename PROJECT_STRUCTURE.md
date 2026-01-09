# StarNest Project Structure

## Directory Tree

```
StarNest/
├── app/                          # Next.js 14 App Router
│   ├── api/                      # API Routes
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   │   └── route.ts      # Login endpoint with 2FA
│   │   │   └── verify-2fa/
│   │   │       └── route.ts      # 2FA verification
│   │   ├── stripe/
│   │   │   ├── webhook/
│   │   │   │   └── route.ts      # Stripe webhook handler
│   │   │   └── create-checkout/
│   │   │       └── route.ts      # Create checkout session
│   │   ├── video/
│   │   │   ├── upload/
│   │   │   │   └── route.ts      # Video upload handler
│   │   │   └── signed-url/
│   │   │       └── route.ts      # Generate signed video URLs
│   │   ├── admin/
│   │   │   ├── ban-user/
│   │   │   │   └── route.ts      # Ban user endpoint
│   │   │   └── unban-user/
│   │   │       └── route.ts      # Unban user endpoint
│   │   ├── posts/
│   │   │   └── create/
│   │   │       └── route.ts      # Create post endpoint
│   │   └── conversations/
│   │       └── create/
│   │           └── route.ts      # Create conversation endpoint
│   ├── admin/
│   │   └── page.tsx              # Admin dashboard page
│   ├── creator/
│   │   └── page.tsx              # Creator dashboard page
│   ├── feed/
│   │   └── page.tsx              # Subscriber feed page
│   ├── auth/
│   │   └── login/
│   │       └── page.tsx          # Login page with 2FA
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page (redirects)
│   └── globals.css                # Global styles
│
├── components/                   # React Components
│   ├── ui/                       # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   └── card.tsx
│   ├── admin/
│   │   └── AdminDashboard.tsx    # Admin dashboard component
│   ├── creator/
│   │   ├── CreatorDashboard.tsx  # Creator dashboard
│   │   └── PostEditor.tsx        # Post creation/editing
│   ├── chat/
│   │   ├── ChatList.tsx          # Conversation list
│   │   └── ChatWindow.tsx        # Chat interface
│   └── feed/
│       ├── FeedContent.tsx       # Feed display
│       └── VideoPlayer.tsx       # HLS video player
│
├── lib/                          # Utility Libraries
│   ├── supabase/
│   │   ├── client.ts             # Client-side Supabase client
│   │   └── server.ts             # Server-side Supabase client
│   ├── stripe.ts                 # Stripe integration
│   ├── auth.ts                   # Authentication utilities (2FA)
│   ├── video-signing.ts          # Video URL signing
│   ├── email.ts                  # Email utilities (Nodemailer)
│   └── utils.ts                  # General utilities
│
├── supabase/                     # Supabase Configuration
│   ├── migrations/
│   │   ├── 001_initial_schema.sql    # Database schema
│   │   └── 002_rls_policies.sql       # Row Level Security policies
│   └── kong.yml                  # Kong API Gateway configuration
│
├── nginx/                        # Nginx Configuration
│   ├── nginx.conf                # Nginx server config
│   └── signing.lua               # Lua script for URL signing
│
├── scripts/                      # Utility Scripts
│   └── transcode.sh              # FFmpeg HLS transcoding script
│
├── docker-compose.yml            # Docker Compose configuration
├── Dockerfile                    # Next.js Dockerfile
├── package.json                  # Node.js dependencies
├── tsconfig.json                 # TypeScript configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── next.config.js                # Next.js configuration
├── postcss.config.js             # PostCSS configuration
├── .gitignore                    # Git ignore rules
├── .env.example                   # Environment variables template
│
├── README.md                     # Main documentation
├── ARCHITECTURE.md               # Architecture documentation
├── SETUP.md                      # Setup guide
└── PROJECT_STRUCTURE.md          # This file
```

## Key Files Explained

### Configuration Files

- **docker-compose.yml**: Orchestrates all services (Postgres, Supabase, Next.js, Nginx, FFmpeg, SMTP)
- **Dockerfile**: Builds Next.js production image
- **package.json**: Node.js dependencies and scripts
- **tsconfig.json**: TypeScript compiler configuration
- **tailwind.config.ts**: Tailwind CSS theme and utilities
- **next.config.js**: Next.js build and runtime configuration

### Database

- **supabase/migrations/001_initial_schema.sql**: 
  - Creates all tables (profiles, posts, media, subscriptions, conversations, messages, etc.)
  - Sets up indexes and triggers
  - Defines custom types (user_role, media_type, post_status)

- **supabase/migrations/002_rls_policies.sql**:
  - Enables Row Level Security on all tables
  - Creates helper functions (is_admin, is_creator, has_active_subscription)
  - Implements RLS policies for content access, chat, and admin operations

### API Routes

- **app/api/auth/**: Authentication endpoints
  - `login`: Handles login, triggers 2FA for admins
  - `verify-2fa`: Verifies email-based 2FA codes

- **app/api/stripe/**: Stripe integration
  - `webhook`: Handles Stripe webhook events
  - `create-checkout`: Creates Stripe checkout sessions

- **app/api/video/**: Video management
  - `upload`: Handles video uploads, triggers transcoding
  - `signed-url`: Generates signed URLs for video access

- **app/api/admin/**: Admin operations
  - `ban-user`: Bans a user
  - `unban-user`: Unbans a user

### Components

- **components/admin/AdminDashboard.tsx**: 
  - User management
  - Subscription overview
  - Revenue statistics
  - Ban/unban controls

- **components/creator/CreatorDashboard.tsx**:
  - Post management
  - Subscriber statistics
  - Chat interface
  - Revenue overview

- **components/chat/**: Real-time chat components
  - `ChatList.tsx`: Lists all conversations
  - `ChatWindow.tsx`: Message display and input

- **components/feed/**: Subscriber-facing components
  - `FeedContent.tsx`: Displays posts (free/paid based on subscription)
  - `VideoPlayer.tsx`: HLS video player with hls.js

### Libraries

- **lib/supabase/**: Supabase client wrappers
  - `client.ts`: Client-side Supabase client
  - `server.ts`: Server-side Supabase client with admin access

- **lib/auth.ts**: Authentication utilities
  - `generate2FACode()`: Creates and emails 2FA codes
  - `verify2FACode()`: Verifies 2FA codes
  - `isAdmin()` / `isCreator()`: Role checks

- **lib/video-signing.ts**: Video URL security
  - `signVideoUrl()`: Generates HMAC-signed URLs
  - `verifyVideoSignature()`: Verifies signatures

- **lib/stripe.ts**: Stripe integration
  - Stripe client initialization
  - Checkout session creation
  - Subscription management

- **lib/email.ts**: Email utilities
  - `sendEmail()`: Generic email sending
  - `send2FACode()`: Sends 2FA codes

### Infrastructure

- **nginx/nginx.conf**: 
  - HLS video serving configuration
  - Signed URL verification
  - CORS headers
  - Range request support

- **nginx/signing.lua**: 
  - Lua script for verifying signed URLs
  - Checks HMAC signature and expiry

- **scripts/transcode.sh**:
  - FFmpeg transcoding script
  - Creates 3 quality levels (480p, 720p, 1080p)
  - Generates master playlist

## Data Flow Examples

### Video Upload Flow

1. Creator uploads video → `app/api/video/upload/route.ts`
2. File saved to `/app/uploads`
3. FFmpeg transcodes → `scripts/transcode.sh`
4. HLS files stored in `/app/processed/{post_id}/`
5. Database updated with `hls_path`
6. Nginx serves videos → `nginx/nginx.conf`

### Chat Flow

1. Subscriber creates conversation → `app/api/conversations/create/route.ts`
2. RLS checks subscription status
3. Messages sent via Supabase Realtime
4. `components/chat/ChatWindow.tsx` displays messages
5. RLS enforces access (subscriber ↔ creator only)

### Authentication Flow

1. User logs in → `app/api/auth/login/route.ts`
2. If admin → `lib/auth.ts` generates 2FA code
3. Email sent → `lib/email.ts`
4. Admin enters code → `app/api/auth/verify-2fa/route.ts`
5. Access granted

## Environment Variables

See `.env.example` for all required variables:

- **White-Label**: SITE_NAME, SITE_LOGO_URL, SITE_PRIMARY_COLOR, SITE_DOMAIN
- **Creator**: CREATOR_DISPLAY_NAME, CREATOR_BIO, CREATOR_AVATAR_URL, CREATOR_BANNER_URL
- **Supabase**: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, POSTGRES_PASSWORD
- **Stripe**: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_ID
- **SMTP**: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM_EMAIL
- **Admin**: ADMIN_EMAIL, ADMIN_2FA_CODE_EXPIRY_SECONDS
- **Video**: VIDEO_SIGNING_SECRET, VIDEO_URL_EXPIRY_SECONDS

## Security Features

1. **Row Level Security**: Database-level access control
2. **Signed URLs**: HMAC-signed video URLs with expiry
3. **Email 2FA**: Admin authentication with one-time codes
4. **Rate Limiting**: Chat message rate limiting
5. **Banned Users**: Complete access denial for banned users
6. **Service Role**: Backend-only access with elevated permissions

## Development Workflow

1. **Local Development**:
   ```bash
   npm install
   npm run dev
   ```

2. **Docker Development**:
   ```bash
   docker compose up -d
   ```

3. **Production Build**:
   ```bash
   npm run build
   docker compose build
   docker compose up -d
   ```

## Testing Checklist

- [ ] Authentication (login, 2FA)
- [ ] Post creation (free/paid)
- [ ] Video upload and transcoding
- [ ] Video playback with signed URLs
- [ ] Stripe subscription flow
- [ ] Chat (subscriber ↔ creator)
- [ ] Admin operations (ban/unban)
- [ ] RLS policies (content access)
- [ ] Email delivery (2FA codes)

