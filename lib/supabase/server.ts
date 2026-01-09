import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Logging utility
function logError(error: any, context: string) {
  const logDir = '/app/logs'
  const logFile = path.join(logDir, 'errors.log')
  const timestamp = new Date().toISOString()
  
  try {
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true })
    }
    
    const logEntry = `[${timestamp}] [${context}]\n${JSON.stringify(error, null, 2)}\n${error?.stack || ''}\n\n`
    fs.appendFileSync(logFile, logEntry)
  } catch (logErr) {
    console.error('Failed to write log:', logErr)
  }
  
  console.error(`[${context}]`, error)
}

export async function createSupabaseServerClient() {
  const cookieStore = await cookies()
  // Use SUPABASE_URL for server-side (internal Docker network), fallback to NEXT_PUBLIC for compatibility
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://supabase-kong:8000'
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  
  try {
    return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            // Ensure secure options for production, but allow http in development
            const cookieOptions = {
              ...options,
              httpOnly: options?.httpOnly ?? true,
              secure: process.env.NODE_ENV === 'production' ? true : false, // false for localhost
              sameSite: options?.sameSite ?? ('lax' as const),
              path: options?.path ?? '/',
              maxAge: options?.maxAge ?? 60 * 60 * 24 * 7, // 7 days default
            }
            cookieStore.set(name, value, cookieOptions)
          })
        } catch (err) {
          logError(err, 'setAll-cookies')
        }
      },
    },
  })
  } catch (error) {
    logError({ error, supabaseUrl }, 'createSupabaseServerClient')
    throw error
  }
}

export function createSupabaseAdminServerClient() {
  // Use SUPABASE_URL for server-side (internal Docker network)
  const supabaseUrl = process.env.SUPABASE_URL || 'http://supabase-kong:8000'
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  
  try {
    return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
  } catch (error) {
    logError({ error, supabaseUrl }, 'createSupabaseAdminServerClient')
    throw error
  }
}
