import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { isCreator } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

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
    
    // Check if creator
    const creator = await isCreator(user.id)
    if (!creator) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }
    
    const formData = await request.formData()
    const file = formData.get('file') as File
    const postId = formData.get('postId') as string
    
    if (!file || !postId) {
      return NextResponse.json(
        { error: 'Missing file or postId' },
        { status: 400 }
      )
    }
    
    // Save uploaded file
    const uploadsDir = process.env.UPLOADS_DIR || '/app/uploads'
    const uploadPath = join(uploadsDir, `${postId}_${file.name}`)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    await mkdir(uploadsDir, { recursive: true })
    await writeFile(uploadPath, buffer)
    
    // Transcode video to HLS (run in FFmpeg container)
    const processedDir = process.env.PROCESSED_DIR || '/app/processed'
    const transcodeScript = '/transcode.sh'
    
    // Note: In production, use a job queue (Redis/RabbitMQ)
    // For now, execute directly (requires shared volume)
    try {
      await execAsync(`docker exec starnest-ffmpeg sh ${transcodeScript} "${uploadPath}" "${processedDir}" "${postId}"`)
    } catch (error) {
      console.error('Transcoding error:', error)
      // Fallback: transcode locally if FFmpeg is available
      await execAsync(`sh ${transcodeScript} "${uploadPath}" "${processedDir}" "${postId}"`)
    }
    
    // Update media record
    const hlsPath = `/media/videos/${postId}/master.m3u8`
    
    await supabase.from('media').insert({
      post_id: postId,
      type: 'video',
      storage_path: uploadPath,
      hls_path: hlsPath,
    })
    
    return NextResponse.json({
      success: true,
      hlsPath,
    })
  } catch (error) {
    console.error('Video upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload video' },
      { status: 500 }
    )
  }
}

