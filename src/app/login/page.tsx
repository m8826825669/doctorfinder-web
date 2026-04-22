'use client'

import { useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { Stethoscope, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const [form, setForm]       = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('Welcome back!')
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  // Quick-fill test users
  const fill = (email: string) => setForm({ email, password: 'Password@123' })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-blue-600 font-bold text-2xl">
            <Stethoscope size={28} /> DoctorFinder
          </Link>
          <p className="text-gray-500 mt-2">Sign in to your account</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" placeholder="you@example.com" required
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="label mb-0">Password</label>
                <Link href="/forgot-password" className="text-xs text-blue-600 hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} className="input pr-10" placeholder="••••••••" required
                  value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
                <button type="button" className="absolute right-3 top-2.5 text-gray-400"
                  onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Don't have an account?{' '}
            <Link href="/register" className="text-blue-600 font-medium hover:underline">Sign up</Link>
          </p>
        </div>

        {/* Quick test login */}
        <div className="mt-6 card bg-gray-50 border-dashed">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Test Login</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Patient',  email: 'john@gmail.com' },
              { label: 'Doctor',   email: 'drshahid@gmail.com' },
              { label: 'Admin',    email: 'admin@doctorfinder.com' },
              { label: 'Patient 2',email: 'ayesha@gmail.com' },
            ].map(u => (
              <button key={u.email} onClick={() => fill(u.email)}
                className="text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 hover:border-blue-300 hover:text-blue-600 transition-colors text-left">
                <span className="font-medium">{u.label}</span>
                <span className="block text-gray-400 truncate">{u.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
