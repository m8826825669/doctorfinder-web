import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import Cookies from 'js-cookie'

// ─── Token helpers ────────────────────────────────────────────────────────────

export const TOKEN_KEY   = 'df_access_token'
export const REFRESH_KEY = 'df_refresh_token'
export const USER_KEY    = 'df_user'

export const getToken   = () => Cookies.get(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY)
export const getRefresh = () => Cookies.get(REFRESH_KEY) || localStorage.getItem(REFRESH_KEY)

export const setTokens = (access: string, refresh: string) => {
  Cookies.set(TOKEN_KEY, access, { expires: 1 })
  Cookies.set(REFRESH_KEY, refresh, { expires: 7 })
  localStorage.setItem(TOKEN_KEY, access)
  localStorage.setItem(REFRESH_KEY, refresh)
}

export const clearTokens = () => {
  Cookies.remove(TOKEN_KEY)
  Cookies.remove(REFRESH_KEY)
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem(USER_KEY)
}

// ─── Auth injector ────────────────────────────────────────────────────────────

function withAuth(instance: AxiosInstance) {
  instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = getToken()
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })
  return instance
}

// ─── Service clients ──────────────────────────────────────────────────────────

export const authApi = withAuth(axios.create({
  baseURL: process.env.NEXT_PUBLIC_AUTH_URL,
  headers: { 'Content-Type': 'application/json' },
}))

export const doctorApi = withAuth(axios.create({
  baseURL: process.env.NEXT_PUBLIC_DOCTOR_URL,
  headers: { 'Content-Type': 'application/json' },
}))

export const appointmentApi = withAuth(axios.create({
  baseURL: process.env.NEXT_PUBLIC_APPOINTMENT_URL,
  headers: { 'Content-Type': 'application/json' },
}))

export const paymentApi = withAuth(axios.create({
  baseURL: process.env.NEXT_PUBLIC_PAYMENT_URL,
  headers: { 'Content-Type': 'application/json' },
}))

export const searchApi = withAuth(axios.create({
  baseURL: process.env.NEXT_PUBLIC_SEARCH_URL,
  headers: { 'Content-Type': 'application/json' },
}))

// ─── API functions ────────────────────────────────────────────────────────────

// Auth
export const api = {
  auth: {
    register: (data: {
  name:        string
  email:       string
  phone:       string
  password:    string
  role:        string
  gender:      string
  dateOfBirth: string
}) => authApi.post('/api/auth/register', data),
    login: (data: { email: string; password: string }) =>
      authApi.post('/api/auth/login', data),
    refresh: (refreshToken: string) =>
      authApi.post('/api/auth/refresh', { refreshToken }),
    logout: () =>
      authApi.post('/api/auth/logout'),
    forgotPassword: (email: string) =>
      authApi.post('/api/auth/forgot-password', { email }),
    resetPassword: (data: { email: string; otp: string; newPassword: string }) =>
      authApi.post('/api/auth/reset-password', data),
  },

  // Doctor
  doctor: {
    register: (data: object) =>
      doctorApi.post('/api/doctors/register', data),
    getProfile: (doctorId: number) =>
      doctorApi.get(`/api/doctors/${doctorId}`),
    getMyProfile: () =>
      doctorApi.get('/api/doctors/my-profile'),
    updateProfile: (data: object) =>
      doctorApi.put('/api/doctors/my-profile', data),
    getClinics: (doctorId: number) =>
      doctorApi.get(`/api/doctors/${doctorId}/clinics`),
    addClinic: (data: object) =>
      doctorApi.post('/api/doctors/clinics', data),
    getSchedules: (doctorId: number) =>
      doctorApi.get(`/api/doctors/${doctorId}/schedules`),
    createSchedule: (data: object) =>
      doctorApi.post('/api/doctors/schedules', data),
    deleteSchedule: (scheduleId: number) =>
      doctorApi.delete(`/api/doctors/schedules/${scheduleId}`),
    getSlots: (doctorId: number, date: string) =>
      doctorApi.get(`/api/doctors/${doctorId}/slots?date=${date}`),
    getAvailableSlots: (doctorId: number, date: string) =>
      doctorApi.get(`/api/doctors/${doctorId}/slots/available?date=${date}`),
    // Admin
    getAllPending: () =>
      doctorApi.get('/api/admin/doctors/pending'),
    approve: (doctorId: number) =>
      doctorApi.patch(`/api/admin/doctors/${doctorId}/approve`),
    reject: (doctorId: number, reason: string) =>
      doctorApi.patch(`/api/admin/doctors/${doctorId}/reject`, { reason }),
  },

  // Appointment
  appointment: {
    book: (data: { doctorId: number; slotId: number; notes?: string }) =>
      appointmentApi.post('/api/appointments', data),
    getById: (id: number) =>
      appointmentApi.get(`/api/appointments/${id}`),
    getMyAppointments: () =>
      appointmentApi.get('/api/appointments/my'),
    getDoctorAppointments: () =>
      appointmentApi.get('/api/appointments/doctor'),
    cancel: (id: number, reason: string) =>
      appointmentApi.patch(`/api/appointments/${id}/cancel`, { reason }),
    complete: (id: number) =>
      appointmentApi.patch(`/api/appointments/${id}/complete`),
  },

  // Payment
  payment: {
    createOrder: (data: { appointmentId: number; patientId: number; doctorId: number; amount: number; currency: string }) =>
      paymentApi.post('/api/payments/create-order', data),
    verify: (data: { appointmentId: number; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) =>
      paymentApi.post('/api/payments/verify', data),
    getOrder: (appointmentId: number) =>
      paymentApi.get(`/api/payments/order/${appointmentId}`),
    getByAppointment: (appointmentId: number) =>
      paymentApi.get(`/api/payments/by-appointment/${appointmentId}`),
    getMyPayments: () =>
      paymentApi.get('/api/payments/my'),
  },

  // Search
  search: {
    doctors: (params: object) =>
      searchApi.get('/api/search/doctors', { params }),
    suggest: (query: string) =>
      searchApi.get(`/api/search/suggest?query=${query}`),
  },
}
