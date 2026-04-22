import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/context/AuthContext'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'DoctorFinder — Book Top Doctors in India',
  description: 'Find and book appointments with verified doctors across India. Instant confirmation, online and in-clinic.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      </head>
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              success: { duration: 3000, style: { background: '#10b981', color: '#fff' } },
              error:   { duration: 4000, style: { background: '#ef4444', color: '#fff' } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  )
}
