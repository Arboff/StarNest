import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/auth'
import { createSupabaseAdminServerClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const admin = await isAdmin(user.id)
    if (!admin) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }
    
    const { userId, reason } = await request.json()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId' },
        { status: 400 }
      )
    }
    
    const adminSupabase = createSupabaseAdminServerClient()
    
    // Ban user
    await adminSupabase
      .from('profiles')
      .update({ is_banned: true })
      .eq('id', userId)
    
    // Log ban
    await adminSupabase.from('banned_users').insert({
      user_id: userId,
      banned_by: user.id,
      reason: reason || null,
    })
    
    // Log audit
    await adminSupabase.from('audit_logs').insert({
      admin_id: user.id,
      action: 'ban_user',
      resource_type: 'profile',
      resource_id: userId,
      details: { reason },
      ip_address: request.headers.get('x-forwarded-for') || request.ip,
      user_agent: request.headers.get('user-agent'),
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Ban user error:', error)
    return NextResponse.json(
      { error: 'Failed to ban user' },
      { status: 500 }
    )
  }
}

