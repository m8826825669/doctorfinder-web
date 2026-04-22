'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useState } from 'react'
import { Menu, X, Stethoscope, User, LogOut, Calendar, Search } from 'lucide-react'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
            <Stethoscope size={24} />
            DoctorFinder
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/doctors" className="text-gray-600 hover:text-blue-600 font-medium flex items-center gap-1.5 transition-colors">
              <Search size={16} /> Find Doctors
            </Link>

            {isAuthenticated ? (
              <>
                {user?.role === 'PATIENT' && (
                  <Link href="/appointments" className="text-gray-600 hover:text-blue-600 font-medium flex items-center gap-1.5 transition-colors">
                    <Calendar size={16} /> My Appointments
                  </Link>
                )}
                {user?.role === 'DOCTOR' && (
                  <Link href="/doctor/dashboard" className="text-gray-600 hover:text-blue-600 font-medium flex items-center gap-1.5 transition-colors">
                    <Calendar size={16} /> Dashboard
                  </Link>
                )}
                {user?.role === 'ADMIN' && (
                  <Link href="/admin" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
                    Admin Panel
                  </Link>
                )}
                <div className="flex items-center gap-3 ml-2">
                  <span className="text-sm text-gray-500 flex items-center gap-1.5">
                    <User size={15} /> {user?.name}
                  </span>
                  <button onClick={logout} className="btn-secondary py-1.5 text-sm flex items-center gap-1.5">
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="btn-secondary py-1.5 text-sm">Login</Link>
                <Link href="/register" className="btn-primary py-1.5 text-sm">Sign Up</Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-2">
          <Link href="/doctors" className="block py-2 text-gray-700 font-medium" onClick={() => setOpen(false)}>Find Doctors</Link>
          {isAuthenticated ? (
            <>
              {user?.role === 'PATIENT' && (
                <Link href="/appointments" className="block py-2 text-gray-700 font-medium" onClick={() => setOpen(false)}>My Appointments</Link>
              )}
              {user?.role === 'DOCTOR' && (
                <Link href="/doctor/dashboard" className="block py-2 text-gray-700 font-medium" onClick={() => setOpen(false)}>Dashboard</Link>
              )}
              {user?.role === 'ADMIN' && (
                <Link href="/admin" className="block py-2 text-gray-700 font-medium" onClick={() => setOpen(false)}>Admin Panel</Link>
              )}
              <div className="pt-2 border-t border-gray-100">
                <p className="text-sm text-gray-500 mb-2">{user?.name}</p>
                <button onClick={() => { logout(); setOpen(false) }} className="text-red-600 font-medium text-sm">Logout</button>
              </div>
            </>
          ) : (
            <div className="flex gap-3 pt-2">
              <Link href="/login"    className="btn-secondary py-1.5 text-sm" onClick={() => setOpen(false)}>Login</Link>
              <Link href="/register" className="btn-primary  py-1.5 text-sm" onClick={() => setOpen(false)}>Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
