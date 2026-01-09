'use client'

import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'

interface VideoPlayerProps {
  hlsPath: string
  thumbnail?: string
}

export default function VideoPlayer({ hlsPath, thumbnail }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [signedUrl, setSignedUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSignedUrl()
  }, [hlsPath])

  const loadSignedUrl = async () => {
    const res = await fetch('/api/video/signed-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hlsPath }),
    })

    const data = await res.json()
    if (data.url) {
      setSignedUrl(data.url)
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!signedUrl || !videoRef.current) return

    const video = videoRef.current

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      })

      hls.loadSource(signedUrl)
      hls.attachMedia(video)

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLoading(false)
      })

      return () => {
        hls.destroy()
      }
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = signedUrl
      setLoading(false)
    }
  }, [signedUrl])

  if (loading) {
    return (
      <div className="w-full aspect-video bg-gray-900 flex items-center justify-center">
        <p className="text-white">Loading video...</p>
      </div>
    )
  }

  return (
    <video
      ref={videoRef}
      controls
      className="w-full"
      poster={thumbnail}
      preload="metadata"
    >
      Your browser does not support the video tag.
    </video>
  )
}

