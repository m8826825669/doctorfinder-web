'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import AppointmentCard from '@/components/AppointmentCard'
import { LoadingSpinner, EmptyState } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import type { Appointment, AppointmentStatus } from '@/types'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

const TABS: { label: string; statuses: AppointmentStatus[] }[] = [
  { label: 'Upcoming',   statuses: ['PENDING', 'CONFIRMED'] },
  { label: 'Completed',  statuses: ['COMPLETED'] },
  { label: 'Cancelled',  statuses: ['CANCELLED', 'NO_SHOW'] },
  { label: 'All',        statuses: [] },
]

export default function AppointmentsPage() {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const router = useRouter()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading,      setLoading]      = useState(true)
  const [activeTab,    setActiveTab]    = useState(0)
  const [cancelling,   setCancelling]   = useState<number | null>(null)
  const [showCancelModal, setShowCancelModal] = useState<number | null>(null)
  const [cancelReason, setCancelReason] = useState('')

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated) { router.push('/login'); return }
    fetchAppointments()
  }, [isAuthenticated, authLoading])

  const fetchAppointments = async () => {
    setLoading(true)
    try {
      const res = await api.appointment.getMyAppointments()
      setAppointments(res.data ?? [])
    } catch {
      toast.error('Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id: number) => {
    setCancelling(id)
    try {
      await api.appointment.cancel(id, cancelReason || 'Cancelled by patient')
      toast.success('Appointment cancelled')
      setShowCancelModal(null)
      setCancelReason('')
      fetchAppointments()
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Cancellation failed')
    } finally {
      setCancelling(null)
    }
  }

  const filtered = activeTab === 3
    ? appointments
    : appointments.filter(a => TABS[activeTab].statuses.includes(a.status))

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Appointments</h1>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
          {TABS.map((tab, i) => (
            <button key={tab.label} onClick={() => setActiveTab(i)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors
                ${activeTab === i ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {tab.label}
              <span className="ml-1 text-xs text-gray-400">
                ({i === 3 ? appointments.length : appointments.filter(a => TABS[i].statuses.includes(a.status)).length})
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner text="Loading appointments…" />
        ) : filtered.length === 0 ? (
          <EmptyState title="No appointments" description="Book a doctor to get started" />
        ) : (
          <div className="space-y-4">
            {filtered.map(appt => (
              <AppointmentCard
                key={appt.id}
                appointment={appt}
                onCancel={(id) => setShowCancelModal(id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Cancel modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Cancel Appointment</h2>
            <p className="text-gray-500 text-sm mb-4">
              Are you sure? If you paid, a full refund will be initiated automatically.
            </p>
            <textarea
              className="input resize-none mb-4" rows={3}
              placeholder="Reason for cancellation (optional)"
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
            />
            <div className="flex gap-3">
              <button onClick={() => setShowCancelModal(null)} className="btn-secondary flex-1">Keep It</button>
              <button
                onClick={() => handleCancel(showCancelModal)}
                disabled={cancelling === showCancelModal}
                className="btn-danger flex-1">
                {cancelling === showCancelModal ? 'Cancelling…' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
