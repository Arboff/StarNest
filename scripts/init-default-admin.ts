// TypeScript version of init script
import { createClient } from '@supabase/supabase-js'

let initPromise: Promise<void> | null = null

export async function createDefaultAdmin() {
  // Prevent multiple simultaneous initializations
  if (initPromise) {
    return initPromise
  }

  initPromise = (async () => {
    // Use SUPABASE_URL for server-side (internal Docker network)
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://supabase-kong:8000'
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    
    if (!serviceRoleKey) {
      console.log('SUPABASE_SERVICE_ROLE_KEY not set, skipping admin creation')
      return
    }

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@starnest.local'
    const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!'

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    try {
      // Check if admin already exists
      const { data: existingUsers, error: listError } = await supabase.auth.admin.listUsers()
      
      if (listError) {
        console.error('Error listing users:', listError)
        return
      }

      const adminExists = existingUsers?.users?.some(u => u.email === adminEmail)

      if (adminExists) {
        console.log('Admin user already exists')
        // Ensure profile exists and is marked as admin
        const user = existingUsers?.users?.find(u => u.email === adminEmail)
        
        if (user) {
          await supabase
            .from('profiles')
            .upsert({
              id: user.id,
              email: adminEmail,
              role: 'admin',
              must_change_password: true
            }, {
              onConflict: 'id'
            })
        }
        return
      }

      // Create admin user
      const { data: newUser, error } = await supabase.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        user_metadata: {
          role: 'admin'
        }
      })

      if (error) {
        console.error('Error creating admin user:', error)
        return
      }

      if (newUser?.user) {
        // Create profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: newUser.user.id,
            email: adminEmail,
            role: 'admin',
            must_change_password: true
          })

        if (profileError) {
          console.error('Error creating profile:', profileError)
          return
        }

        console.log('✅ Default admin user created!')
        console.log(`   Email: ${adminEmail}`)
        console.log(`   Password: ${adminPassword}`)
        console.log('   ⚠️  IMPORTANT: Change this password on first login!')
      }
    } catch (error) {
      console.error('Error in createDefaultAdmin:', error)
    } finally {
      initPromise = null
    }
  })()

  return initPromise
}
