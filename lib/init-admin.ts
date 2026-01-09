// Initialize default admin user on server startup
// This runs once when the server starts

let adminInitialized = false

export async function initializeDefaultAdmin() {
  // Only run once
  if (adminInitialized) {
    return
  }

  // Only run on server side
  if (typeof window !== 'undefined') {
    return
  }

  try {
    const { createDefaultAdmin } = await import('../scripts/init-default-admin.js')
    await createDefaultAdmin()
    adminInitialized = true
  } catch (error) {
    console.error('Failed to initialize default admin:', error)
  }
}

