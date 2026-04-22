// ─── Auth ─────────────────────────────────────────────────────────────────────

export type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN'

export interface User {
  userId: number
  email: string
  name: string
  role: Role
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  userId: number
  email: string
  name: string
  role: Role
}

// ─── Doctor ───────────────────────────────────────────────────────────────────

export type DoctorStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED'

export interface Clinic {
  id: number
  name: string
  address: string
  city: string
  state: string
  pincode: string
  latitude?: number
  longitude?: number
  isPrimary: boolean
}

export interface Schedule {
  id: number
  dayOfWeek: string
  startTime: string
  endTime: string
  slotDurationMinutes: number
  isActive: boolean
}

export interface TimeSlot {
  id: number
  date: string
  startTime: string
  endTime: string
  isBooked: boolean
  isLocked: boolean
}

export interface Doctor {
  id: number
  userId: number
  name: string
  email: string
  specialization: string
  qualification: string
  experienceYears: number
  consultationFee: number
  onlineFee: number
  bio: string
  languagesSpoken: string
  status: DoctorStatus
  clinics: Clinic[]
  schedules?: Schedule[]
  rating?: number
  reviewCount?: number
}

// ─── Appointment ──────────────────────────────────────────────────────────────

export type AppointmentStatus =
  | 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW'

export interface Appointment {
  id: number
  patientId: number
  doctorId: number
  slotId: number
  status: AppointmentStatus
  notes: string
  cancelledBy?: string
  cancellationReason?: string
  appointmentDate: string
  startTime: string
  endTime: string
  doctorName?: string
  patientName?: string
  specialization?: string
  clinicName?: string
  consultationFee?: number
  createdAt: string
}

// ─── Payment ──────────────────────────────────────────────────────────────────

export type PaymentStatus =
  | 'PENDING' | 'CREATED' | 'CAPTURED' | 'FAILED' | 'REFUND_INITIATED' | 'REFUNDED'

export interface Payment {
  id: number
  appointmentId: number
  userId: number
  razorpayOrderId: string
  razorpayPaymentId?: string
  amountInPaise: number
  amountInRupees: number
  currency: string
  status: PaymentStatus
  failureReason?: string
  refundId?: string
  createdAt: string
}

export interface OrderResponse {
  razorpayOrderId: string
  appointmentId: number
  amountInPaise: number
  currency: string
  keyId: string
  status: string
}

// ─── Search ───────────────────────────────────────────────────────────────────

export interface SearchFilters {
  query?: string
  specialization?: string
  city?: string
  minFee?: number
  maxFee?: number
  minExperience?: number
  language?: string
}

export interface PagedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

// ─── API response wrapper ─────────────────────────────────────────────────────

export interface ApiError {
  message: string
  status: number
}
