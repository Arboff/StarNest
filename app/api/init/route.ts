// API route to initialize default admin
// Can be called manually or on startup

import { NextResponse } from 'next/server'
import { createDefaultAdmin } from '@/scripts/init-default-admin'

export async function GET() {
  try {
    await createDefaultAdmin()
    return NextResponse.json({ 
      success: true,
      message: 'Admin initialization completed'
    })
  } catch (error) {
    console.error('Init error:', error)
    return NextResponse.json(
      { error: 'Failed to initialize admin' },
      { status: 500 }
    )
  }
}

