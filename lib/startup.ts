// Startup initialization - runs once when server starts
import { createDefaultAdmin } from '../scripts/init-default-admin'

let initialized = false

export async function initializeOnStartup() {
  if (initialized) {
    return
  }
  
  // Only run on server-side
  if (typeof window !== 'undefined') {
    return
  }
  
  initialized = true
  
  try {
    console.log('🚀 Initializing StarNest...')
    
    // Wait a bit for Supabase services to be ready
    await new Promise(resolve => setTimeout(resolve, 5000))
    
    // Create default admin
    await createDefaultAdmin()
    
    console.log('✅ Startup initialization complete!')
  } catch (error) {
    console.error('❌ Startup initialization error:', error)
    // Don't throw - allow app to start even if init fails
  }
}

// Auto-initialize when module loads (server-side only)
// This will run when the layout is first loaded
if (typeof window === 'undefined') {
  // Don't await - let it run in background
  initializeOnStartup().catch(() => {
    // Silently fail - will retry on next request
  })
}

