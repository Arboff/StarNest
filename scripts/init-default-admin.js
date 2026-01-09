// Node.js script to create default admin user
// This runs on Next.js startup if admin doesn't exist

const { createClient } = require('@supabase/supabase-js')

async function createDefaultAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:8000'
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
    const { data: existingUsers } = await supabase.auth.admin.listUsers()
    const adminExists = existingUsers?.users?.some(u => u.email === adminEmail)

    if (adminExists) {
      console.log('Admin user already exists')
      // Ensure profile exists and is marked as admin
      const { data: adminUser } = await supabase.auth.admin.listUsers()
      const user = adminUser?.users?.find(u => u.email === adminEmail)
      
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
      await supabase
        .from('profiles')
        .insert({
          id: newUser.user.id,
          email: adminEmail,
          role: 'admin',
          must_change_password: true
        })

      console.log('✅ Default admin user created!')
      console.log(`   Email: ${adminEmail}`)
      console.log(`   Password: ${adminPassword}`)
      console.log('   ⚠️  IMPORTANT: Change this password on first login!')
    }
  } catch (error) {
    console.error('Error in createDefaultAdmin:', error)
  }
}

// Run if called directly
if (require.main === module) {
  createDefaultAdmin()
}

module.exports = { createDefaultAdmin }

