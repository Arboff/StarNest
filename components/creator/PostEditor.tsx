'use client'

import { useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface PostEditorProps {
  onClose: () => void
  onSave: () => void
}

export default function PostEditor({ onClose, onSave }: PostEditorProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isPaid, setIsPaid] = useState(false)
  const [uploading, setUploading] = useState(false)
  const supabase = createSupabaseClient()

  const handleSave = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: post, error } = await supabase
      .from('posts')
      .insert({
        creator_id: user.id,
        title,
        content,
        is_paid: isPaid,
        status: 'draft',
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating post:', error)
      return
    }

    onSave()
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Create post first
    const { data: post } = await supabase
      .from('posts')
      .insert({
        creator_id: user.id,
        title: file.name,
        is_paid: isPaid,
        status: 'draft',
      })
      .select()
      .single()

    if (!post) {
      setUploading(false)
      return
    }

    // Upload file
    const formData = new FormData()
    formData.append('file', file)
    formData.append('postId', post.id)

    const res = await fetch('/api/video/upload', {
      method: 'POST',
      body: formData,
    })

    setUploading(false)

    if (res.ok) {
      onSave()
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Create Post</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="w-full min-h-[200px] p-2 border rounded-md"
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isPaid"
              checked={isPaid}
              onChange={(e) => setIsPaid(e.target.checked)}
            />
            <label htmlFor="isPaid">Paid content</label>
          </div>
          <div>
            <label className="block mb-2">Upload Video</label>
            <input
              type="file"
              accept="video/*"
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave}>Save</Button>
            <Button variant="outline" onClick={onClose}>Cancel</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

