'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import { LoadingSpinner, EmptyState, ErrorMessage } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import type { Doctor } from '@/types'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { CheckCircle, XCircle, MapPin, Clock, IndianRupee, Languages, Eye } from 'lucide-react'
import Link from 'next/link'

export default function AdminPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const router = useRouter()

  const [doctors,   setDoctors]   = useState<Doctor[]>([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')
  const [tab,       setTab]       = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING')
  const [processing,setProcessing]= useState<number | null>(null)
  const [rejectModal, setRejectModal] = useState<number | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated || user?.role !== 'ADMIN') { router.push('/login'); return }
    loadDoctors()
  }, [isAuthenticated, authLoading, user])

  const loadDoctors = async () => {
    setLoading(true)
    try {
      const res = await api.doctor.getAllPending()
      setDoctors(res.data ?? [])
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to load doctors')
    } finally {
      setLoading(false)
    }
  }

  const approve = async (doctorId: number) => {
    setProcessing(doctorId)
    try {
      await api.doctor.approve(doctorId)
      toast.success('Doctor approved — profile is now live')
      setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, status: 'APPROVED' } : d))
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Approval failed')
    } finally {
      setProcessing(null)
    }
  }

  const reject = async (doctorId: number) => {
    if (!rejectReason.trim()) return toast.error('Please enter a rejection reason')
    setProcessing(doctorId)
    try {
      await api.doctor.reject(doctorId, rejectReason)
      toast.success('Doctor rejected')
      setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, status: 'REJECTED' } : d))
      setRejectModal(null)
      setRejectReason('')
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Rejection failed')
    } finally {
      setProcessing(null)
    }
  }

  const filtered = doctors.filter(d => d.status === tab)

  const counts = {
    PENDING:  doctors.filter(d => d.status === 'PENDING').length,
    APPROVED: doctors.filter(d => d.status === 'APPROVED').length,
    REJECTED: doctors.filter(d => d.status === 'REJECTED').length,
  }

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><LoadingSpinner /></div>
  if (error)   return <div className="min-h-screen bg-gray-50"><Navbar /><div className="p-8"><ErrorMessage message={error} /></div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-500 text-sm mt-1">Doctor verification queue</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Pending Review', count: counts.PENDING,  color: 'yellow' },
            { label: 'Approved',       count: counts.APPROVED, color: 'green'  },
            { label: 'Rejected',       count: counts.REJECTED, color: 'red'    },
          ].map(s => (
            <div key={s.label} className="card text-center">
              <p className={`text-3xl font-bold text-${s.color}-600`}>{s.count}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
          {(['PENDING','APPROVED','REJECTED'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors
                ${tab === t ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
              {t} <span className="text-xs text-gray-400">({counts[t]})</span>
            </button>
          ))}
        </div>

        {/* Doctor cards */}
        {filtered.length === 0 ? (
          <EmptyState title={`No ${tab.toLowerCase()} doctors`} />
        ) : (
          <div className="space-y-4">
            {filtered.map(doctor => {
              const primaryClinic = doctor.clinics?.find(c => c.isPrimary) ?? doctor.clinics?.[0]
              const initials = doctor.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)

              return (
                <div key={doctor.id} className="card">
                  <div className="flex gap-4">
                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg flex-shrink-0">
                      {initials}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-gray-900">Dr. {doctor.name}</h3>
                          <p className="text-blue-600 text-sm">{doctor.specialization}</p>
                          <p className="text-gray-500 text-sm">{doctor.qualification}</p>
                        </div>
                        <span className={`
                          flex-shrink-0 px-2.5 py-0.5 rounded-full text-xs font-medium
                          ${doctor.status === 'PENDING'  ? 'bg-yellow-100 text-yellow-800' : ''}
                          ${doctor.status === 'APPROVED' ? 'bg-green-100  text-green-800'  : ''}
                          ${doctor.status === 'REJECTED' ? 'bg-red-100    text-red-800'    : ''}
                        `}>{doctor.status}</span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock size={13}/> {doctor.experienceYears} yrs exp
                        </span>
                        <span className="flex items-center gap-1">
                          <IndianRupee size={13}/> ₹{doctor.consultationFee} consultation
                        </span>
                        {primaryClinic && (
                          <span className="flex items-center gap-1">
                            <MapPin size={13}/> {primaryClinic.city}
                          </span>
                        )}
                        {doctor.languagesSpoken && (
                          <span className="flex items-center gap-1">
                            <Languages size={13}/> {doctor.languagesSpoken}
                          </span>
                        )}
                      </div>

                      {/* Clinics */}
                      {doctor.clinics?.length > 0 && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg text-xs text-gray-600">
                          <span className="font-medium">Clinic: </span>
                          {doctor.clinics.map(c => `${c.name}, ${c.city}`).join(' · ')}
                        </div>
                      )}

                      {/* Action buttons */}
                      {tab === 'PENDING' && (
                        <div className="mt-4 flex gap-3">
                          <Link href={`/doctors/${doctor.id}`} target="_blank"
                            className="btn-secondary py-1.5 text-sm flex items-center gap-1.5">
                            <Eye size={14}/> View Profile
                          </Link>
                          <button
                            onClick={() => approve(doctor.id)}
                            disabled={processing === doctor.id}
                            className="flex items-center gap-1.5 px-4 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50">
                            <CheckCircle size={14}/>
                            {processing === doctor.id ? 'Approving…' : 'Approve'}
                          </button>
                          <button
                            onClick={() => { setRejectModal(doctor.id); setRejectReason('') }}
                            disabled={processing === doctor.id}
                            className="flex items-center gap-1.5 px-4 py-1.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50">
                            <XCircle size={14}/> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Reject Doctor Application</h2>
            <p className="text-gray-500 text-sm mb-4">Provide a reason. This will be sent to the doctor via email.</p>
            <textarea
              className="input resize-none mb-4" rows={4}
              placeholder="e.g. Qualification documents are incomplete…"
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
            />
            <div className="flex gap-3">
              <button onClick={() => setRejectModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={() => reject(rejectModal)}
                disabled={processing === rejectModal}
                className="btn-danger flex-1">
                {processing === rejectModal ? 'Rejecting…' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
