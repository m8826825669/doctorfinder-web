'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { LoadingSpinner, ErrorMessage } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import type { Doctor, TimeSlot } from '@/types'
import toast from 'react-hot-toast'
import { MapPin, Clock, IndianRupee, Languages, Star, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, addDays } from 'date-fns'

export default function DoctorProfilePage() {
  const { id }    = useParams<{ id: string }>()
  const router    = useRouter()
  const { user, isAuthenticated } = useAuth()

  const [doctor,      setDoctor]      = useState<Doctor | null>(null)
  const [slots,       setSlots]       = useState<TimeSlot[]>([])
  const [selectedDate,setSelectedDate]= useState(new Date())
  const [selectedSlot,setSelectedSlot]= useState<TimeSlot | null>(null)
  const [notes,       setNotes]       = useState('')
  const [loading,     setLoading]     = useState(true)
  const [slotsLoading,setSlotsLoading]= useState(false)
  const [booking,     setBooking]     = useState(false)
  const [error,       setError]       = useState('')

  useEffect(() => {
    api.doctor.getProfile(Number(id))
      .then(r => setDoctor(r.data))
      .catch(() => setError('Doctor not found'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!doctor) return
    setSlotsLoading(true)
    api.doctor.getAvailableSlots(doctor.id, format(selectedDate, 'yyyy-MM-dd'))
      .then(r => setSlots(r.data ?? []))
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false))
  }, [doctor, selectedDate])

  const bookAppointment = async () => {
    if (!isAuthenticated) return router.push('/login')
    if (!selectedSlot) return toast.error('Please select a time slot')
    setBooking(true)
    try {
      const res = await api.appointment.book({
        doctorId: doctor!.id,
        slotId: selectedSlot.id,
        notes,
      })
      toast.success('Appointment booked! Redirecting to payment…')
      router.push(`/appointments/${res.data.id}/pay`)
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /><LoadingSpinner /></div>
  if (error || !doctor) return <div className="min-h-screen bg-gray-50"><Navbar /><div className="p-8"><ErrorMessage message={error || 'Doctor not found'} /></div></div>

  const primaryClinic = doctor.clinics?.find(c => c.isPrimary) ?? doctor.clinics?.[0]
  const initials = doctor.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  // 7-day date strip
  const dates = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i))

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left: Profile */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <div className="flex gap-5">
                <div className="w-20 h-20 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-2xl flex-shrink-0">
                  {initials}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Dr. {doctor.name}</h1>
                  <p className="text-blue-600 font-medium">{doctor.specialization}</p>
                  <p className="text-gray-500 text-sm">{doctor.qualification}</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><Clock size={13}/>{doctor.experienceYears} yrs experience</span>
                    {primaryClinic && <span className="flex items-center gap-1"><MapPin size={13}/>{primaryClinic.city}, {primaryClinic.state}</span>}
                    {doctor.languagesSpoken && <span className="flex items-center gap-1"><Languages size={13}/>{doctor.languagesSpoken}</span>}
                  </div>
                </div>
              </div>

              {doctor.bio && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <h3 className="font-semibold text-gray-900 mb-1">About</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{doctor.bio}</p>
                </div>
              )}
            </div>

            {/* Clinics */}
            {doctor.clinics?.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">Clinics</h3>
                <div className="space-y-3">
                  {doctor.clinics.map(clinic => (
                    <div key={clinic.id} className="flex items-start gap-3 text-sm">
                      <MapPin size={15} className="text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900">{clinic.name}
                          {clinic.isPrimary && <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">Primary</span>}
                        </p>
                        <p className="text-gray-500">{clinic.address}, {clinic.city} — {clinic.pincode}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Booking widget */}
          <div className="space-y-4">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-500">Consultation Fee</p>
                  <p className="text-2xl font-bold text-gray-900 flex items-center gap-1">
                    <IndianRupee size={18}/>{doctor.consultationFee}
                  </p>
                </div>
                {doctor.rating && (
                  <div className="flex items-center gap-1 bg-green-50 px-3 py-1.5 rounded-lg">
                    <Star size={14} className="text-yellow-500 fill-yellow-500"/>
                    <span className="font-bold text-gray-700">{doctor.rating.toFixed(1)}</span>
                  </div>
                )}
              </div>

              {/* Date selector */}
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1"><Calendar size={14}/> Select Date</p>
                <div className="flex gap-1 overflow-x-auto pb-1">
                  {dates.map(d => (
                    <button key={d.toISOString()}
                      onClick={() => { setSelectedDate(d); setSelectedSlot(null) }}
                      className={`flex-shrink-0 text-center px-3 py-2 rounded-lg text-xs font-medium transition-colors
                        ${format(d,'yyyy-MM-dd') === format(selectedDate,'yyyy-MM-dd')
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                      <div>{format(d,'EEE')}</div>
                      <div>{format(d,'d')}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time slots */}
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Available Slots</p>
                {slotsLoading ? (
                  <p className="text-gray-400 text-sm text-center py-4">Loading slots…</p>
                ) : slots.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">No slots available</p>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5">
                    {slots.map(slot => (
                      <button key={slot.id}
                        disabled={slot.isBooked || slot.isLocked}
                        onClick={() => setSelectedSlot(slot)}
                        className={`text-xs py-2 px-1 rounded-lg font-medium transition-colors
                          ${slot.isBooked || slot.isLocked
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : selectedSlot?.id === slot.id
                              ? 'bg-blue-600 text-white'
                              : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
                        {slot.startTime}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Notes */}
              <div className="mb-4">
                <label className="label">Notes (optional)</label>
                <textarea className="input resize-none" rows={2} placeholder="Reason for visit…"
                  value={notes} onChange={e => setNotes(e.target.value)} />
              </div>

              <button onClick={bookAppointment} disabled={booking || !selectedSlot} className="btn-primary w-full">
                {booking ? 'Booking…' : `Book Appointment${selectedSlot ? ` — ${selectedSlot.startTime}` : ''}`}
              </button>

              {!isAuthenticated && (
                <p className="text-center text-xs text-gray-400 mt-2">You'll be asked to login before booking</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
