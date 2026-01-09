# Supabase Setup Reference

This document references the [official Supabase documentation](https://supabase.com/docs) and explains how StarNest implements Supabase for Next.js 14 App Router.

## Implementation Overview

StarNest uses **self-hosted Supabase** with the following components:
- **PostgreSQL** - Database
- **GoTrue** - Authentication service
- **PostgREST** - REST API
- **Realtime** - WebSocket-based real-time features
- **Storage API** - File storage
- **Kong** - API Gateway

## Client Setup

### Browser Client (`lib/supabase/client.ts`)

For client-side components, we use `createBrowserClient` from `@supabase/ssr`:

```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  
  return createBrowserClient(supabaseUrl, supabaseAnonKey)
}
```

**Usage:** Use in React components marked with `'use client'`

**Reference:** [Supabase SSR Docs - Browser Client](https://supabase.com/docs/guides/auth/server-side/creating-a-client)

### Server Client (`lib/supabase/server.ts`)

For server-side components and API routes, we use `createServerClient`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createSupabaseServerClient() {
  const cookieStore = await cookies()
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // Ignore errors in Server Components
        }
      },
    },
  })
}
```

**Usage:** Use in Server Components and API routes

**Reference:** [Supabase SSR Docs - Server Client](https://supabase.com/docs/guides/auth/server-side/creating-a-client)

## Package Versions

```json
{
  "@supabase/supabase-js": "^2.39.0",
  "@supabase/ssr": "^0.5.1"
}
```

These versions are compatible with Next.js 14 App Router.

## Environment Variables

Required environment variables:

```env
# Public (safe for client-side)
NEXT_PUBLIC_SUPABASE_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Private (server-side only)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## Authentication Flow

### 1. User Login
- User submits credentials via `/api/auth/login`
- Supabase Auth validates credentials
- JWT token stored in HTTP-only cookies
- Session managed automatically by `@supabase/ssr`

### 2. Protected Routes
- Server components check authentication via `createSupabaseServerClient()`
- Client components use `createSupabaseClient()` for real-time updates
- RLS policies enforce access control at database level

### 3. Admin 2FA
- Admin login triggers 2FA code generation
- Code sent via email (SMTP)
- Code verified via `/api/auth/verify-2fa`
- Session established after verification

## Row Level Security (RLS)

All database tables have RLS enabled. Policies enforce:
- **Content Access:** Free posts public, paid posts require subscription
- **Chat Access:** Subscribers can only access their own conversations
- **Admin Access:** Admins bypass all restrictions

**Reference:** [Supabase RLS Docs](https://supabase.com/docs/guides/auth/row-level-security)

## Realtime Subscriptions

For real-time features (chat, notifications):

```typescript
const channel = supabase
  .channel('messages')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
  }, (payload) => {
    // Handle new message
  })
  .subscribe()
```

**Reference:** [Supabase Realtime Docs](https://supabase.com/docs/guides/realtime)

## Storage

File uploads use Supabase Storage:

```typescript
const { data, error } = await supabase.storage
  .from('bucket-name')
  .upload('path/to/file', file)
```

**Reference:** [Supabase Storage Docs](https://supabase.com/docs/guides/storage)

## Self-Hosted Configuration

Since we're self-hosting Supabase, we configure:

1. **Kong API Gateway** - Routes requests to Supabase services
2. **GoTrue** - Authentication service (port 9999)
3. **PostgREST** - REST API (port 3001)
4. **Realtime** - WebSocket service (port 4000)
5. **Storage API** - File storage (port 5000)

All services are accessible via Kong on port 8000.

## Troubleshooting

### Common Issues

1. **"createBrowserClient is not a function"**
   - Update `@supabase/ssr` to version `^0.5.1` or higher
   - Run `npm install @supabase/ssr@latest`

2. **"Cookies not working"**
   - Ensure `createServerClient` uses proper cookie handling
   - Check that `cookies()` is awaited in async functions

3. **"RLS policies not working"**
   - Verify policies are enabled: `ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;`
   - Check that user is authenticated: `auth.uid() IS NOT NULL`

4. **"Realtime not connecting"**
   - Verify Realtime service is running
   - Check WebSocket connection in browser console
   - Ensure RLS policies allow subscription

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase GitHub](https://github.com/supabase/supabase)
- [Next.js + Supabase Guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Self-Hosting Guide](https://supabase.com/docs/guides/self-hosting)

## Best Practices

1. ✅ Always use `createBrowserClient` for client components
2. ✅ Always use `createServerClient` for server components
3. ✅ Never expose `SUPABASE_SERVICE_ROLE_KEY` to client
4. ✅ Use RLS policies instead of application-level checks
5. ✅ Handle errors gracefully in all Supabase calls
6. ✅ Clean up subscriptions in `useEffect` cleanup functions

