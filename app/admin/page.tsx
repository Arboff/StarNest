import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/auth'
import AdminDashboard from '@/components/admin/AdminDashboard'
import PasswordChangeGuard from '@/components/admin/PasswordChangeGuard'

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const admin = await isAdmin(user.id)
  if (!admin) {
    redirect('/')
  }

  return (
    <PasswordChangeGuard>
      <AdminDashboard />
    </PasswordChangeGuard>
  )
}

