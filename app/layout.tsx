import React from "react"
import type { Metadata, Viewport } from 'next'
import { Oswald, Inter } from 'next/font/google'

import './globals.css'

const _oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald' })
const _inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Championbandwagon — Social Community',
  description: 'Create an email-verified profile, share photos and thoughts, and join the Championbandwagon community.',
  generator: 'v0.app',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Championbandwagon',
  },
  formatDetection: {
    telephone: false,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#064e3b',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
