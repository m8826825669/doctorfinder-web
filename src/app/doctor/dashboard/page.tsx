'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import AppointmentCard from '@/components/AppointmentCard'
import { LoadingSpinner, EmptyState, ErrorMessage } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import type { Appointment, Doctor, Schedule, Clinic } from '@/types'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { Calendar, Clock, MapPin, Plus, Trash2, BarChart3, Users, CheckCircle, XCircle } from 'lucide-react'

type Tab = 'appointments' | 'schedules' | 'clinics' | 'profile'

const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']

export default function DoctorDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const router = useRouter()

  const [tab,          setTab]          = useState<Tab>('appointments')
  const [doctor,       setDoctor]       = useState<Doctor | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [schedules,    setSchedules]    = useState<Schedule[]>([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState('')

  // New schedule form
  const [newSchedule, setNewSchedule] = useState({
    dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '17:00', slotDurationMinutes: 30,
  })
  const [addingSchedule, setAddingSchedule] = useState(false)

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated || user?.role !== 'DOCTOR') { router.push('/login'); return }
    loadAll()
  }, [isAuthenticated, authLoading, user])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [profileRes, apptRes] = await Promise.all([
        api.doctor.getMyProfile(),
        api.appointment.getDoctorAppointments(),
      ])
      setDoctor(profileRes.data)
      setAppointments(apptRes.data ?? [])
      const schedRes = await api.doctor.getSchedules(profileRes.data.id)
      setSchedules(schedRes.data ?? [])
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  const addSchedule = async () => {
    setAddingSchedule(true)
    try {
      await api.doctor.createSchedule(newSchedule)
      toast.success('Schedule added')
      const res = await api.doctor.getSchedules(doctor!.id)
      setSchedules(res.data ?? [])
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to add schedule')
    } finally {
      setAddingSchedule(false)
    }
  }

  const deleteSchedule = async (scheduleId: number) => {
    try {
      await api.doctor.deleteSchedule(scheduleId)
      toast.success('Schedule removed')
      setSchedules(prev => prev.filter(s => s.id !== scheduleId))
    } catch {
      toast.error('Failed to delete schedule')
    }
  }

  const completeAppointment = async (id: number) => {
    try {
      await api.appointment.complete(id)
      toast.success('Marked as completed')
      loadAll()
    } catch {
      toast.error('Failed to update appointment')
    }
  }

  // Stats
  const stats = {
    today:     appointments.filter(a => a.appointmentDate === new Date().toISOString().slice(0,10)).length,
    upcoming:  appointments.filter(a => ['PENDING','CONFIRMED'].includes(a.status)).length,
    completed: appointments.filter(a => a.status === 'COMPLETED').length,
    total:     appointments.length,
  }

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><LoadingSpinner /></div>
  if (error)   return <div className="min-h-screen bg-gray-50"><Navbar /><div className="p-8"><ErrorMessage message={error} /></div></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Welcome, Dr. {user?.name}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {doctor?.specialization} ·{' '}
            <span className={doctor?.status === 'APPROVED' ? 'text-green-600 font-medium' : 'text-yellow-600 font-medium'}>
              {doctor?.status}
            </span>
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Today's Appointments", value: stats.today,     icon: Calendar,   color: 'blue'   },
            { label: 'Upcoming',             value: stats.upcoming,  icon: Clock,      color: 'orange' },
            { label: 'Completed',            value: stats.completed, icon: CheckCircle,color: 'green'  },
            { label: 'Total Patients',        value: stats.total,    icon: Users,      color: 'purple' },
          ].map(s => (
            <div key={s.label} className="card flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-${s.color}-100 flex-shrink-0`}>
                <s.icon size={18} className={`text-${s.color}-600`} />
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
          {(['appointments','schedules','clinics'] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg capitalize transition-colors
                ${tab === t ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* ── APPOINTMENTS TAB ── */}
        {tab === 'appointments' && (
          <div className="space-y-4">
            {appointments.length === 0 ? (
              <EmptyState title="No appointments yet" />
            ) : (
              appointments
                .sort((a, b) => (a.appointmentDate > b.appointmentDate ? -1 : 1))
                .map(appt => (
                  <div key={appt.id}>
                    <AppointmentCard appointment={appt} showDoctor={false} />
                    {appt.status === 'CONFIRMED' && (
                      <div className="mt-2 ml-0 flex gap-2">
                        <button onClick={() => completeAppointment(appt.id)}
                          className="text-sm flex items-center gap-1 text-green-600 hover:text-green-700 font-medium">
                          <CheckCircle size={14} /> Mark Complete
                        </button>
                      </div>
                    )}
                  </div>
                ))
            )}
          </div>
        )}

        {/* ── SCHEDULES TAB ── */}
        {tab === 'schedules' && (
          <div className="space-y-4">
            {/* Add schedule form */}
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Plus size={16} /> Add Working Hours
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="label">Day</label>
                  <select className="input" value={newSchedule.dayOfWeek}
                    onChange={e => setNewSchedule(p => ({ ...p, dayOfWeek: e.target.value }))}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Start Time</label>
                  <input type="time" className="input" value={newSchedule.startTime}
                    onChange={e => setNewSchedule(p => ({ ...p, startTime: e.target.value }))} />
                </div>
                <div>
                  <label className="label">End Time</label>
                  <input type="time" className="input" value={newSchedule.endTime}
                    onChange={e => setNewSchedule(p => ({ ...p, endTime: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Slot (mins)</label>
                  <select className="input" value={newSchedule.slotDurationMinutes}
                    onChange={e => setNewSchedule(p => ({ ...p, slotDurationMinutes: Number(e.target.value) }))}>
                    {[15,20,30,45,60].map(m => <option key={m} value={m}>{m} min</option>)}
                  </select>
                </div>
              </div>
              <button onClick={addSchedule} disabled={addingSchedule} className="btn-primary mt-3">
                {addingSchedule ? 'Adding…' : 'Add Schedule'}
              </button>
            </div>

            {/* Existing schedules */}
            {schedules.length === 0 ? (
              <EmptyState title="No schedules yet" description="Add your working hours above" />
            ) : (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">Your Working Hours</h3>
                <div className="space-y-2">
                  {DAYS.map(day => {
                    const daySchedules = schedules.filter(s => s.dayOfWeek === day)
                    if (!daySchedules.length) return null
                    return (
                      <div key={day}>
                        {daySchedules.map(s => (
                          <div key={s.id} className="flex items-center justify-between py-2.5 border-b border-gray-50">
                            <div className="flex items-center gap-3">
                              <span className="w-24 text-sm font-medium text-gray-700 capitalize">
                                {day.slice(0,3)}
                              </span>
                              <span className="flex items-center gap-1 text-sm text-gray-500">
                                <Clock size={13}/> {s.startTime} – {s.endTime}
                              </span>
                              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                                {s.slotDurationMinutes} min slots
                              </span>
                            </div>
                            <button onClick={() => deleteSchedule(s.id)}
                              className="text-gray-400 hover:text-red-500 transition-colors">
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── CLINICS TAB ── */}
        {tab === 'clinics' && (
          <div className="space-y-4">
            {(!doctor?.clinics || doctor.clinics.length === 0) ? (
              <EmptyState title="No clinics registered" description="Contact admin to add clinic information" />
            ) : (
              doctor.clinics.map((clinic: Clinic) => (
                <div key={clinic.id} className="card">
                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="text-blue-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {clinic.name}
                        {clinic.isPrimary && (
                          <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Primary</span>
                        )}
                      </h3>
                      <p className="text-gray-500 text-sm mt-1">{clinic.address}</p>
                      <p className="text-gray-500 text-sm">{clinic.city}, {clinic.state} — {clinic.pincode}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </div>
  )
}
