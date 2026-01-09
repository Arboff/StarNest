'use client'

import { useEffect, useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase/client'
import ChatWindow from './ChatWindow'

interface Conversation {
  id: string
  subscriber_id: string
  last_message_at: string
  profiles: {
    display_name: string
    email: string
  }
}

export default function ChatList() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const supabase = createSupabaseClient()

  useEffect(() => {
    loadConversations()

    // Subscribe to new conversations
    const channel = supabase
      .channel('conversations')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
        },
        () => {
          loadConversations()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const loadConversations = async () => {
    const { data } = await supabase
      .from('conversations')
      .select(`
        *,
        profiles:subscriber_id (
          display_name,
          email
        )
      `)
      .order('last_message_at', { ascending: false })

    setConversations(data || [])
  }

  return (
    <div className="flex h-[600px] border rounded-lg">
      <div className="w-1/3 border-r overflow-y-auto">
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
              selectedConversation === conv.id ? 'bg-blue-50' : ''
            }`}
            onClick={() => setSelectedConversation(conv.id)}
          >
            <p className="font-semibold">
              {conv.profiles?.display_name || conv.profiles?.email}
            </p>
            <p className="text-sm text-gray-500">
              {conv.last_message_at
                ? new Date(conv.last_message_at).toLocaleDateString()
                : 'No messages'}
            </p>
          </div>
        ))}
      </div>
      <div className="flex-1">
        {selectedConversation ? (
          <ChatWindow conversationId={selectedConversation} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Select a conversation
          </div>
        )}
      </div>
    </div>
  )
}

