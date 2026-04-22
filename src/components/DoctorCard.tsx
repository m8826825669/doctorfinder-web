import Link from 'next/link'
import { Star, MapPin, Clock, IndianRupee, Languages } from 'lucide-react'
import type { Doctor } from '@/types'

export default function DoctorCard({ doctor }: { doctor: Doctor }) {
  const primaryClinic = doctor.clinics?.find(c => c.isPrimary) ?? doctor.clinics?.[0]
  const initials = doctor.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        {/* Avatar */}
        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xl flex-shrink-0">
          {initials}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-gray-900 text-lg">Dr. {doctor.name}</h3>
              <p className="text-blue-600 text-sm font-medium">{doctor.specialization}</p>
              <p className="text-gray-500 text-sm">{doctor.qualification}</p>
            </div>
            {doctor.rating && (
              <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg flex-shrink-0">
                <Star size={13} className="text-yellow-500 fill-yellow-500" />
                <span className="text-sm font-semibold text-gray-700">{doctor.rating.toFixed(1)}</span>
                {doctor.reviewCount && <span className="text-xs text-gray-400">({doctor.reviewCount})</span>}
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Clock size={13} /> {doctor.experienceYears} yrs exp
            </span>
            {primaryClinic && (
              <span className="flex items-center gap-1">
                <MapPin size={13} /> {primaryClinic.city}
              </span>
            )}
            {doctor.languagesSpoken && (
              <span className="flex items-center gap-1">
                <Languages size={13} /> {doctor.languagesSpoken}
              </span>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-1 text-gray-900 font-semibold">
              <IndianRupee size={15} />
              <span>{doctor.consultationFee}</span>
              <span className="text-gray-400 font-normal text-sm">/ visit</span>
            </div>
            <Link href={`/doctors/${doctor.id}`} className="btn-primary py-1.5 text-sm">
              Book Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
