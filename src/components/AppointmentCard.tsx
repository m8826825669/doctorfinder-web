import { Calendar, Clock, User, MapPin, IndianRupee } from 'lucide-react'
import Link from 'next/link'
import type { Appointment } from '@/types'

const statusClass: Record<string, string> = {
  PENDING:   'badge-pending',
  CONFIRMED: 'badge-confirmed',
  CANCELLED: 'badge-cancelled',
  COMPLETED: 'badge-completed',
  NO_SHOW:   'badge-cancelled',
}

export default function AppointmentCard({
  appointment,
  onCancel,
  showDoctor = true,
}: {
  appointment: Appointment
  onCancel?: (id: number) => void
  showDoctor?: boolean
}) {
  const canCancel = ['PENDING', 'CONFIRMED'].includes(appointment.status)
  const canPay    = appointment.status === 'PENDING'

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          {showDoctor && appointment.doctorName && (
            <h3 className="font-semibold text-gray-900">Dr. {appointment.doctorName}</h3>
          )}
          {appointment.specialization && (
            <p className="text-blue-600 text-sm">{appointment.specialization}</p>
          )}
          {!showDoctor && appointment.patientName && (
            <h3 className="font-semibold text-gray-900 flex items-center gap-1.5">
              <User size={14} /> {appointment.patientName}
            </h3>
          )}

          <div className="mt-2 space-y-1 text-sm text-gray-500">
            <p className="flex items-center gap-1.5">
              <Calendar size={13} /> {appointment.appointmentDate}
            </p>
            <p className="flex items-center gap-1.5">
              <Clock size={13} /> {appointment.startTime} – {appointment.endTime}
            </p>
            {appointment.clinicName && (
              <p className="flex items-center gap-1.5">
                <MapPin size={13} /> {appointment.clinicName}
              </p>
            )}
            {appointment.consultationFee && (
              <p className="flex items-center gap-1.5">
                <IndianRupee size={13} /> {appointment.consultationFee}
              </p>
            )}
          </div>

          {appointment.notes && (
            <p className="mt-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
              {appointment.notes}
            </p>
          )}
        </div>

        <span className={statusClass[appointment.status] ?? 'badge-pending'}>
          {appointment.status}
        </span>
      </div>

      {(canPay || canCancel) && (
        <div className="mt-4 pt-4 border-t border-gray-100 flex gap-3">
          {canPay && (
            <Link href={`/appointments/${appointment.id}/pay`} className="btn-primary py-1.5 text-sm">
              Pay Now
            </Link>
          )}
          {canCancel && onCancel && (
            <button onClick={() => onCancel(appointment.id)} className="btn-danger py-1.5 text-sm">
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  )
}
