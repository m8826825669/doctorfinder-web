'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import { Star } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()
  const [rating,   setRating]   = useState(0)
  const [hovered,  setHovered]  = useState(0)
  const [comment,  setComment]  = useState('')
  const [loading,  setLoading]  = useState(false)
  const [submitted,setSubmitted]= useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rating) return toast.error('Please select a rating')
    setLoading(true)
    // Review API endpoint — wire up when review service is built
    await new Promise(r => setTimeout(r, 600))
    setSubmitted(true)
    toast.success('Review submitted! Thank you.')
    setLoading(false)
  }

  if (submitted) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="card">
          <Star size={48} className="text-yellow-400 fill-yellow-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Thank you for your feedback!</h2>
          <p className="text-gray-500 text-sm mb-6">Your review helps other patients make better decisions.</p>
          <button onClick={() => router.push('/doctors')} className="btn-primary w-full">Find More Doctors</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="card">
          <h1 className="text-xl font-semibold text-gray-900 mb-1">Leave a Review</h1>
          <p className="text-gray-500 text-sm mb-6">Rate your experience with this doctor</p>

          <form onSubmit={submit} className="space-y-5">
            {/* Star picker */}
            <div>
              <label className="label mb-2">Your Rating</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(n => (
                  <button key={n} type="button"
                    onMouseEnter={() => setHovered(n)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => setRating(n)}
                    className="p-1 transition-transform hover:scale-110">
                    <Star size={32}
                      className={`transition-colors ${n <= (hovered || rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-sm text-gray-500 mt-1">
                  {['','Poor','Fair','Good','Very Good','Excellent'][rating]}
                </p>
              )}
            </div>

            <div>
              <label className="label">Comments (optional)</label>
              <textarea className="input resize-none" rows={4}
                placeholder="Describe your experience…"
                value={comment} onChange={e => setComment(e.target.value)} />
            </div>

            <button type="submit" className="btn-primary w-full" disabled={loading || !rating}>
              {loading ? 'Submitting…' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
