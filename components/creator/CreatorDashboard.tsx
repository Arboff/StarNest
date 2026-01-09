'use client'

import { useEffect, useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import PostEditor from '@/components/creator/PostEditor'
import ChatList from '@/components/chat/ChatList'

interface Post {
  id: string
  title: string
  content: string
  is_paid: boolean
  status: string
  published_at: string
  created_at: string
}

export default function CreatorDashboard() {
  const [posts, setPosts] = useState<Post[]>([])
  const [showEditor, setShowEditor] = useState(false)
  const [stats, setStats] = useState({
    totalPosts: 0,
    subscribers: 0,
    revenue: 0,
  })
  const supabase = createSupabaseClient()

  useEffect(() => {
    loadPosts()
    loadStats()
  }, [])

  const loadPosts = async () => {
    const { data } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })

    setPosts(data || [])
  }

  const loadStats = async () => {
    const { data: subs } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('active', true)

    const { data: postsData } = await supabase
      .from('posts')
      .select('id')

    setStats({
      totalPosts: postsData?.length || 0,
      subscribers: subs?.length || 0,
      revenue: (subs?.length || 0) * 9.99, // Placeholder
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Creator Dashboard</h1>
          <Button onClick={() => setShowEditor(true)}>Create Post</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Total Posts</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.totalPosts}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subscribers</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.subscribers}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${stats.revenue.toFixed(2)}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Posts</CardTitle>
              <CardDescription>Manage your content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 border rounded-lg"
                  >
                    <h3 className="font-semibold">{post.title}</h3>
                    <p className="text-sm text-gray-500">
                      {post.is_paid ? 'Paid' : 'Free'} • {post.status}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Messages</CardTitle>
              <CardDescription>Chat with subscribers</CardDescription>
            </CardHeader>
            <CardContent>
              <ChatList />
            </CardContent>
          </Card>
        </div>

        {showEditor && (
          <PostEditor
            onClose={() => setShowEditor(false)}
            onSave={() => {
              loadPosts()
              setShowEditor(false)
            }}
          />
        )}
      </div>
    </div>
  )
}

