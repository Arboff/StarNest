'use client'

import { useEffect, useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import VideoPlayer from '@/components/feed/VideoPlayer'

interface Post {
  id: string
  title: string
  content: string
  is_paid: boolean
  published_at: string
  media: {
    id: string
    type: string
    hls_path: string
    thumbnail_path: string
  }[]
}

export default function FeedContent() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createSupabaseClient()

  useEffect(() => {
    loadPosts()
  }, [])

  const loadPosts = async () => {
    const { data } = await supabase
      .from('posts')
      .select(`
        *,
        media (*)
      `)
      .eq('status', 'published')
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false })

    setPosts(data || [])
    setLoading(false)
  }

  const handleSubscribe = async () => {
    const res = await fetch('/api/stripe/create-checkout', {
      method: 'POST',
    })

    const data = await res.json()
    if (data.url) {
      window.location.href = data.url
    }
  }

  if (loading) {
    return <div className="p-8">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Feed</h1>
          <Button onClick={handleSubscribe}>Subscribe</Button>
        </div>

        <div className="space-y-6">
          {posts.map((post) => (
            <Card key={post.id}>
              <CardHeader>
                <CardTitle>{post.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4">{post.content}</p>
                {post.media.map((media) => {
                  if (media.type === 'video' && media.hls_path) {
                    return (
                      <VideoPlayer
                        key={media.id}
                        hlsPath={media.hls_path}
                        thumbnail={media.thumbnail_path}
                      />
                    )
                  }
                  return null
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

