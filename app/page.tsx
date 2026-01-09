import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (!user || authError) {
    redirect('/auth/login')
  }

  // Check user role and redirect accordingly
  // Use admin client to bypass RLS if needed
  const { createSupabaseAdminServerClient } = await import('@/lib/supabase/server')
  const adminSupabase = createSupabaseAdminServerClient()
  
  const { data: profile, error: profileError } = await adminSupabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  // If profile query fails, try to determine role from user metadata or default to feed
  if (profileError || !profile) {
    // Default redirect - user can access feed
    redirect('/feed')
  }

  if (profile.role === 'admin') {
    redirect('/admin')
  } else if (profile.role === 'creator') {
    redirect('/creator')
  } else {
    redirect('/feed')
  }
}

