'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'
import { Stethoscope } from 'lucide-react'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', otp: '', newPassword: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match')
    setLoading(true)
    try {
      await api.auth.resetPassword({ email: form.email, otp: form.otp, newPassword: form.newPassword })
      toast.success('Password reset! Please log in.')
      router.push('/login')
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Reset failed. Check your OTP.')
    } finally {
      setLoading(false)
    }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-blue-600 font-bold text-2xl">
            <Stethoscope size={28} /> DoctorFinder
          </Link>
        </div>
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-1">Reset Password</h2>
          <p className="text-gray-500 text-sm mb-5">Enter the OTP from your email and choose a new password.</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" required value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="label">OTP</label>
              <input className="input tracking-[0.5em] text-center text-xl font-bold" maxLength={6}
                placeholder="000000" required value={form.otp} onChange={set('otp')} />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" className="input" placeholder="Min 8 characters" required
                value={form.newPassword} onChange={set('newPassword')} />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" className="input" required
                value={form.confirmPassword} onChange={set('confirmPassword')} />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Resetting…' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
