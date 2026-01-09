import { createSupabaseAdminServerClient } from './supabase/server'
import crypto from 'crypto'
import { send2FACode } from './email'

const CODE_EXPIRY_SECONDS = parseInt(process.env.ADMIN_2FA_CODE_EXPIRY_SECONDS || '600')

export async function generate2FACode(adminId: string, email: string): Promise<string> {
  const supabase = createSupabaseAdminServerClient()
  
  // Generate 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString()
  
  // Hash the code
  const codeHash = crypto.createHash('sha256').update(code).digest('hex')
  
  // Calculate expiry
  const expiresAt = new Date(Date.now() + CODE_EXPIRY_SECONDS * 1000)
  
  // Store in database
  await supabase.from('admin_2fa_codes').insert({
    admin_id: adminId,
    code_hash: codeHash,
    expires_at: expiresAt.toISOString(),
    used: false,
  })
  
  // Send email
  await send2FACode(email, code)
  
  return code
}

export async function verify2FACode(adminId: string, code: string): Promise<boolean> {
  const supabase = createSupabaseAdminServerClient()
  
  // Hash the provided code
  const codeHash = crypto.createHash('sha256').update(code).digest('hex')
  
  // Find valid code
  const { data, error } = await supabase
    .from('admin_2fa_codes')
    .select('*')
    .eq('admin_id', adminId)
    .eq('code_hash', codeHash)
    .eq('used', false)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .single()
  
  if (error || !data) {
    return false
  }
  
  // Mark as used
  await supabase
    .from('admin_2fa_codes')
    .update({ used: true })
    .eq('id', data.id)
  
  return true
}

export async function isAdmin(userId: string): Promise<boolean> {
  try {
    const supabase = createSupabaseAdminServerClient()
    
    // Use admin client which bypasses RLS
    const { data, error } = await supabase
      .from('profiles')
      .select('role, is_banned')
      .eq('id', userId)
      .single()
    
    if (error) {
      console.error('isAdmin query error:', error)
      // If query fails with admin client, there's a deeper issue
      // Log it but return false to allow login without 2FA
      return false
    }
    
    return data?.role === 'admin' && !data?.is_banned
  } catch (error) {
    console.error('isAdmin function error:', error)
    return false
  }
}

export async function isCreator(userId: string): Promise<boolean> {
  const supabase = createSupabaseAdminServerClient()
  const { data } = await supabase
    .from('profiles')
    .select('role, is_banned')
    .eq('id', userId)
    .single()
  
  return data?.role === 'creator' && !data?.is_banned
}

