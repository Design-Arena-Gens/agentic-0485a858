import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Facebook Video Uploader',
  description: 'Automatically upload videos to Facebook',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
