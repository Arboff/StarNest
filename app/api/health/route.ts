// Health check endpoint that also initializes admin if needed
import { NextResponse } from 'next/server'
import { createDefaultAdmin } from '@/scripts/init-default-admin'

let adminInitAttempted = false

export async function GET() {
  // Initialize admin on first health check (only once)
  if (!adminInitAttempted) {
    adminInitAttempted = true
    // Run async without blocking
    createDefaultAdmin().catch(console.error)
  }

  return NextResponse.json({ 
    status: 'ok',
    timestamp: new Date().toISOString()
  })
}

