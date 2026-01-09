import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/auth'
import { generate2FACode } from '@/lib/auth'
import fs from 'fs'
import path from 'path'

function logError(error: any, context: string) {
  const logDir = '/app/logs'
  const logFile = path.join(logDir, 'api-errors.log')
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

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    
    // Validate input - reject empty credentials
    if (!email || !password || email.trim() === '' || password.trim() === '') {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }
    
    logError({ 
      email, 
      hasPassword: !!password, 
      supabaseUrl: process.env.SUPABASE_URL,
      nextPublicUrl: process.env.NEXT_PUBLIC_SUPABASE_URL 
    }, 'login-attempt')
    
    const supabase = await createSupabaseServerClient()
    
    // Sign in user
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    if (authError) {
      logError(authError, 'auth-signin-error')
    }
    
    if (authError || !authData.user) {
      return NextResponse.json(
        { error: 'Invalid credentials', details: authError?.message },
        { status: 401 }
      )
    }
    
    // The session should be available immediately after signInWithPassword
    // The Supabase SSR client automatically sets cookies via the setAll callback
    // Get the session to ensure cookies are set
    const { data: { session: retrievedSession }, error: sessionError } = await supabase.auth.getSession()
    
    if (sessionError) {
      logError(sessionError, 'session-get-error')
    }
    
    if (!retrievedSession && authData.session) {
      // Use the session from authData - cookies should be set by signInWithPassword
      logError({ 
        hasAuthSession: !!authData.session,
        hasGetSession: false,
        note: 'Using session from authData'
      }, 'session-check')
    } else if (!retrievedSession) {
      logError('No session after login', 'session-error')
      // Try to refresh the session
      const { data: { session: refreshedSession } } = await supabase.auth.refreshSession()
      if (refreshedSession) {
        logError('Session refreshed successfully', 'session-refresh')
      }
    }
    
    // Check if admin (with error handling)
    let admin = false
    try {
      admin = await isAdmin(authData.user.id)
    } catch (error) {
      logError(error, 'isAdmin-check-error')
      // If admin check fails, proceed without 2FA for now
      // User can still login
    }
    
    if (admin) {
      // Generate and send 2FA code
      try {
        await generate2FACode(authData.user.id, email)
      } catch (error) {
        logError(error, 'generate-2fa-error')
        // If 2FA generation fails, still allow login but log the error
      }
      
      return NextResponse.json({
        success: true,
        requires2FA: true,
        userId: authData.user.id,
      })
    }
    
    // Non-admin users can proceed
    // For now, also allow admin login without 2FA if check failed
    // Get the session - it should be in authData
    const session = authData.session
    
    if (!session) {
      logError('No session in authData', 'session-missing')
      return NextResponse.json(
        { error: 'Failed to create session' },
        { status: 500 }
      )
    }
    
    // Create response
    const response = NextResponse.json({
      success: true,
      requires2FA: false,
      user: authData.user,
    })
    
    // Manually set the session cookies in the response
    // The Supabase SSR client's setAll callback sets cookies in the cookie store,
    // but we need to ensure they're in the response headers
    const cookieStore = await import('next/headers').then(m => m.cookies())
    const allCookies = cookieStore.getAll()
    
    // Set cookies in response headers
    allCookies.forEach(cookie => {
      response.cookies.set(cookie.name, cookie.value, {
        httpOnly: true,
        secure: false, // false for localhost
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      })
    })
    
    logError({ 
      cookieCount: allCookies.length,
      cookieNames: allCookies.map(c => c.name),
      hasSession: !!session
    }, 'login-response-cookies-set')
    
    return response
  } catch (error) {
    logError(error, 'login-route-error')
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

