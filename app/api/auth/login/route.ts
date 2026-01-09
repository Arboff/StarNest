import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/auth'
import { generate2FACode } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    
    const supabase = await createSupabaseServerClient()
    
    // Sign in user
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    if (authError || !authData.user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }
    
    // Check if admin
    const admin = await isAdmin(authData.user.id)
    
    if (admin) {
      // Generate and send 2FA code
      await generate2FACode(authData.user.id, email)
      
      return NextResponse.json({
        success: true,
        requires2FA: true,
        userId: authData.user.id,
      })
    }
    
    // Non-admin users can proceed
    return NextResponse.json({
      success: true,
      requires2FA: false,
      user: authData.user,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

