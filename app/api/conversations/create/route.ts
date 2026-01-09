import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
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
    
    // Check if user has active subscription
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('active', true)
      .gt('current_period_end', new Date().toISOString())
      .single()
    
    if (!subscription) {
      return NextResponse.json(
        { error: 'Active subscription required' },
        { status: 403 }
      )
    }
    
    // Get creator ID
    const adminSupabase = createSupabaseAdminServerClient()
    const { data: creator } = await adminSupabase
      .from('profiles')
      .select('id')
      .eq('role', 'creator')
      .single()
    
    if (!creator) {
      return NextResponse.json(
        { error: 'Creator not found' },
        { status: 404 }
      )
    }
    
    // Check if conversation already exists
    const { data: existing } = await supabase
      .from('conversations')
      .select('id')
      .eq('subscriber_id', user.id)
      .single()
    
    if (existing) {
      return NextResponse.json({ conversationId: existing.id })
    }
    
    // Create conversation
    const { data: conversation, error } = await supabase
      .from('conversations')
      .insert({
        subscriber_id: user.id,
        creator_id: creator.id,
      })
      .select()
      .single()
    
    if (error) {
      return NextResponse.json(
        { error: 'Failed to create conversation' },
        { status: 500 }
      )
    }
    
    return NextResponse.json({ conversation })
  } catch (error) {
    console.error('Create conversation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

