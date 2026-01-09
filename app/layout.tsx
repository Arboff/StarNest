import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { initializeOnStartup } from "@/lib/startup"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: process.env.SITE_NAME || "StarNest",
  description: "Self-hosted subscription content platform",
}

// Initialize default admin on server startup
if (typeof window === 'undefined') {
  initializeOnStartup().catch(err => {
    console.error('Failed to initialize on startup:', err)
  })
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}

