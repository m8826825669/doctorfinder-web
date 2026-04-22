'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { LoadingSpinner, ErrorMessage } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import type { Appointment, OrderResponse } from '@/types'
import toast from 'react-hot-toast'
import { IndianRupee, ShieldCheck, AlertCircle, CheckCircle } from 'lucide-react'

// Razorpay is loaded globally via layout.tsx <head> script
declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => { open: () => void }
  }
}

interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  order_id: string
  name: string
  description: string
  prefill?: { name?: string; email?: string }
  theme?: { color?: string }
  handler: (response: RazorpayResponse) => void
  modal?: { ondismiss?: () => void }
}

interface RazorpayResponse {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

type PageState = 'loading' | 'ready' | 'processing' | 'success' | 'failed' | 'error'

export default function PaymentPage() {
  const { id }    = useParams<{ id: string }>()
  const router    = useRouter()
  const { user }  = useAuth()

  const [pageState,   setPageState]   = useState<PageState>('loading')
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [order,       setOrder]       = useState<OrderResponse | null>(null)
  const [errorMsg,    setErrorMsg]    = useState('')

  const loadOrderData = useCallback(async () => {
    setPageState('loading')
    try {
      const [apptRes, orderRes] = await Promise.all([
        api.appointment.getById(Number(id)),
        api.payment.getOrder(Number(id)),
      ])
      setAppointment(apptRes.data)
      setOrder(orderRes.data)

      // Already paid
      if (orderRes.data.status === 'CAPTURED') {
        setPageState('success')
      } else {
        setPageState('ready')
      }
    } catch (err: any) {
      // Order may not exist yet (Kafka lag) — try creating it
      try {
        const apptRes = await api.appointment.getById(Number(id))
        setAppointment(apptRes.data)
        const createRes = await api.payment.createOrder({
          appointmentId: Number(id),
          patientId:     user?.userId ?? 0,
          doctorId:      apptRes.data.doctorId,
          amount:        apptRes.data.consultationFee ?? 0,
          currency:      'INR',
        })
        setOrder(createRes.data)
        setPageState('ready')
      } catch {
        setErrorMsg('Could not load payment details. Please try again.')
        setPageState('error')
      }
    }
  }, [id, user])

  useEffect(() => { loadOrderData() }, [loadOrderData])

  const openRazorpay = useCallback(() => {
    if (!order || !appointment || !window.Razorpay) {
      toast.error('Razorpay not loaded. Please refresh.')
      return
    }

    setPageState('processing')

    const options: RazorpayOptions = {
      key:         order.keyId,
      amount:      order.amountInPaise,
      currency:    order.currency,
      order_id:    order.razorpayOrderId,
      name:        'DoctorFinder',
      description: `Appointment #${appointment.id} — Dr. ${appointment.doctorName ?? ''}`,
      prefill: { name: user?.name, email: user?.email },
      theme: { color: '#2563eb' },

      handler: async (response: RazorpayResponse) => {
        setPageState('processing')
        try {
          await api.payment.verify({
            appointmentId:      Number(id),
            razorpayOrderId:    response.razorpay_order_id,
            razorpayPaymentId:  response.razorpay_payment_id,
            razorpaySignature:  response.razorpay_signature,
          })
          setPageState('success')
          toast.success('Payment successful! Appointment confirmed.')
        } catch {
          setPageState('failed')
          toast.error('Payment verification failed. Contact support.')
        }
      },

      modal: {
        ondismiss: () => {
          setPageState('ready')
          toast('Payment cancelled. Your slot is still reserved for 15 minutes.', { icon: '⚠️' })
        },
      },
    }

    new window.Razorpay(options).open()
  }, [order, appointment, user, id])

  // ── Render states ──────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-lg mx-auto px-4 py-12">

        {pageState === 'loading' && <LoadingSpinner text="Loading payment details…" />}

        {pageState === 'error' && (
          <div className="card">
            <ErrorMessage message={errorMsg} />
            <button onClick={loadOrderData} className="btn-primary mt-4 w-full">Retry</button>
          </div>
        )}

        {pageState === 'success' && (
          <div className="card text-center py-8">
            <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
            <p className="text-gray-500 mb-6">
              Your appointment is confirmed. Check your email for the confirmation details.
            </p>
            <button onClick={() => router.push('/appointments')} className="btn-primary w-full">
              View My Appointments
            </button>
          </div>
        )}

        {pageState === 'failed' && (
          <div className="card text-center py-8">
            <AlertCircle size={56} className="text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Failed</h2>
            <p className="text-gray-500 mb-6">
              We couldn't verify your payment. If money was deducted, it will be refunded automatically within 5–7 business days.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setPageState('ready')} className="btn-secondary flex-1">Try Again</button>
              <button onClick={() => router.push('/appointments')} className="btn-primary flex-1">My Appointments</button>
            </div>
          </div>
        )}

        {(pageState === 'ready' || pageState === 'processing') && appointment && order && (
          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-gray-900">Complete Payment</h1>

            {/* Summary card */}
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-4">Appointment Summary</h2>
              <dl className="space-y-3 text-sm">
                {[
                  ['Doctor',      `Dr. ${appointment.doctorName ?? '—'}`],
                  ['Specialization', appointment.specialization ?? '—'],
                  ['Date',        appointment.appointmentDate],
                  ['Time',        `${appointment.startTime} – ${appointment.endTime}`],
                  ['Clinic',      appointment.clinicName ?? '—'],
                  ['Booking ID',  `#${appointment.id}`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <dt className="text-gray-500">{k}</dt>
                    <dd className="font-medium text-gray-900">{v}</dd>
                  </div>
                ))}
                <div className="flex justify-between pt-3 border-t border-gray-100">
                  <dt className="font-semibold text-gray-900">Total Amount</dt>
                  <dd className="font-bold text-blue-600 text-lg flex items-center gap-0.5">
                    <IndianRupee size={15} />{(order.amountInPaise / 100).toFixed(2)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Pay button */}
            <button
              onClick={openRazorpay}
              disabled={pageState === 'processing'}
              className="btn-primary w-full text-base py-3">
              {pageState === 'processing' ? 'Processing…' : `Pay ₹${(order.amountInPaise / 100).toFixed(2)}`}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={13} className="text-green-500" />
              Secured by Razorpay · UPI · Cards · NetBanking · Wallets
            </div>

            <p className="text-center text-xs text-gray-400">
              Your slot is reserved for 15 minutes. Complete payment to confirm.
            </p>
          </div>
        )}

      </div>
    </div>
  )
}
