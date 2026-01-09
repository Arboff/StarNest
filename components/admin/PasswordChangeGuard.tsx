'use client'

import { useEffect, useState } from 'react'
import ChangePasswordModal from '@/components/auth/ChangePasswordModal'

interface PasswordChangeGuardProps {
  children: React.ReactNode
}

export default function PasswordChangeGuard({ children }: PasswordChangeGuardProps) {
  const [mustChangePassword, setMustChangePassword] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkPasswordChange()
  }, [])

  const checkPasswordChange = async () => {
    try {
      const res = await fetch('/api/auth/check-password-change')
      const data = await res.json()
      
      if (res.ok) {
        setMustChangePassword(data.mustChangePassword)
      }
    } catch (error) {
      console.error('Error checking password change:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChanged = () => {
    setMustChangePassword(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (mustChangePassword) {
    return <ChangePasswordModal onSuccess={handlePasswordChanged} />
  }

  return <>{children}</>
}

