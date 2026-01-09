import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isCreator } from '@/lib/auth'
import CreatorDashboard from '@/components/creator/CreatorDashboard'

export default async function CreatorPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const creator = await isCreator(user.id)
  if (!creator) {
    redirect('/')
  }

  return <CreatorDashboard />
}

