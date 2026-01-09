import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { signVideoUrl } from '@/lib/video-signing'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { hlsPath } = await request.json()
    
    if (!hlsPath) {
      return NextResponse.json(
        { error: 'Missing hlsPath' },
        { status: 400 }
      )
    }
    
    // Verify user has access to the video (check post access)
    const videoId = hlsPath.match(/\/media\/videos\/([^\/]+)\//)?.[1]
    
    if (videoId) {
      const { data: media } = await supabase
        .from('media')
        .select('post_id, posts!inner(*)')
        .eq('id', videoId)
        .single()
      
      if (!media) {
        return NextResponse.json(
          { error: 'Video not found' },
          { status: 404 }
        )
      }
    }
    
    // Generate signed URL
    const signedUrl = signVideoUrl(hlsPath)
    const fullUrl = `http://localhost:8080${signedUrl}`
    
    return NextResponse.json({ url: fullUrl })
  } catch (error) {
    console.error('Signed URL error:', error)
    return NextResponse.json(
      { error: 'Failed to generate signed URL' },
      { status: 500 }
    )
  }
}

