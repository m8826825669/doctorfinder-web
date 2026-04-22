'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'
import { Stethoscope, Eye, EyeOff } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name:            '',
    email:           '',
    phone:           '',
    password:        '',
    confirmPassword: '',
    role:            'PATIENT',
    gender:          'MALE',
    dateOfBirth:     '',
  })
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword)
      return toast.error('Passwords do not match')
    if (form.password.length < 6)
      return toast.error('Password must be at least 6 characters')
    if (!form.dateOfBirth)
      return toast.error('Date of birth is required')

    setLoading(true)
    try {
      await api.auth.register({
        name:        form.name.trim(),
        email:       form.email.trim(),
        phone:       form.phone.trim(),
        password:    form.password,
        role:        form.role,
        gender:      form.gender,
        dateOfBirth: form.dateOfBirth,
      })
      toast.success('Account created! Please log in.')
      router.push('/login')
    } catch (err: any) {
      const msg = err?.response?.data?.message
             ?? err?.response?.data?.errors?.[0]
             ?? 'Registration failed'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-blue-600 font-bold text-2xl">
            <Stethoscope size={28} /> DoctorFinder
          </Link>
          <p className="text-gray-500 mt-2">Create your account</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Full Name */}
            <div>
              <label className="label">Full Name</label>
              <input className="input" placeholder="John Doe" required
                value={form.name} onChange={set('name')} />
            </div>

            {/* Email */}
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" placeholder="you@example.com"
                required value={form.email} onChange={set('email')} />
            </div>

            {/* Phone */}
            <div>
              <label className="label">Phone Number</label>
              <input type="tel" className="input" placeholder="9876543210"
                required value={form.phone} onChange={set('phone')}
                pattern="[0-9]{10}" title="Enter a valid 10-digit phone number" />
            </div>

            {/* Role + Gender in a row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">I am a</label>
                <select className="input" value={form.role} onChange={set('role')}>
                  <option value="PATIENT">Patient</option>
                  <option value="DOCTOR">Doctor</option>
                </select>
              </div>
              <div>
                <label className="label">Gender</label>
                <select className="input" value={form.gender} onChange={set('gender')}>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="label">Date of Birth</label>
              <input type="date" className="input" required
                value={form.dateOfBirth} onChange={set('dateOfBirth')}
                max={new Date().toISOString().split('T')[0]} />
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} className="input pr-10"
                  placeholder="Min 6 characters" required
                  value={form.password} onChange={set('password')} />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-2.5 text-gray-400">
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="label">Confirm Password</label>
              <input type="password" className="input" placeholder="Repeat password"
                required value={form.confirmPassword} onChange={set('confirmPassword')} />
            </div>

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{' '}
            <Link href="/login" className="text-blue-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>

      </div>
    </div>
  )
}
