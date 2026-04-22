'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
import DoctorCard from '@/components/DoctorCard'
import { LoadingSpinner, EmptyState } from '@/components/ui'
import { api } from '@/lib/api'
import type { Doctor } from '@/types'
import { Search, SlidersHorizontal, X } from 'lucide-react'

const SPECIALIZATIONS = [
  'Cardiologist','Dermatologist','Orthopedic Surgeon','Gynecologist',
  'Neurologist','Pediatrician','Psychiatrist','ENT Specialist',
  'Ophthalmologist','Urologist','Oncologist','General Physician',
]

export default function DoctorsPage() {
  const searchParams = useSearchParams()
  const [doctors,   setDoctors]   = useState<Doctor[]>([])
  const [loading,   setLoading]   = useState(true)
  const [showFilter,setShowFilter]= useState(false)
  const [filters, setFilters] = useState({
    query:          searchParams.get('query') ?? '',
    specialization: searchParams.get('specialization') ?? '',
    city:           '',
    minFee:         '',
    maxFee:         '',
  })
const extractArray = (data: unknown): Doctor[] => {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object' && 'content' in data) {
    const d = data as { content: unknown }
    return Array.isArray(d.content) ? (d.content as Doctor[]) : []
  }
  return []
}
  const fetchDoctors = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, string> = {}
      if (filters.query)          params.query          = filters.query
      if (filters.specialization) params.specialization = filters.specialization
      if (filters.city)           params.city           = filters.city
      if (filters.minFee)         params.minFee         = filters.minFee
      if (filters.maxFee)         params.maxFee         = filters.maxFee

      const res = await api.search.doctors(params)
const results = extractArray(res.data)
setDoctors(results)
    } catch {
      setDoctors([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { fetchDoctors() }, [fetchDoctors])

  const clearFilters = () => setFilters({ query: '', specialization: '', city: '', minFee: '', maxFee: '' })
  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Find Doctors</h1>
          <p className="text-gray-500 text-sm mt-1">{doctors.length} doctors available</p>
        </div>

        {/* Search bar */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-3 text-gray-400" />
            <input className="input pl-10" placeholder="Search by name, specialization…"
              value={filters.query}
              onChange={e => setFilters(p => ({ ...p, query: e.target.value }))} />
          </div>
          <button onClick={() => setShowFilter(!showFilter)}
            className={`btn-secondary flex items-center gap-2 ${showFilter ? 'border-blue-500 text-blue-600 bg-blue-50' : ''}`}>
            <SlidersHorizontal size={16} /> Filters
          </button>
          {hasFilters && (
            <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-red-500 flex items-center gap-1">
              <X size={14} /> Clear
            </button>
          )}
        </div>

        {/* Filter panel */}
        {showFilter && (
          <div className="card mb-6 grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="label">Specialization</label>
              <select className="input" value={filters.specialization}
                onChange={e => setFilters(p => ({ ...p, specialization: e.target.value }))}>
                <option value="">All</option>
                {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">City</label>
              <input className="input" placeholder="e.g. Delhi" value={filters.city}
                onChange={e => setFilters(p => ({ ...p, city: e.target.value }))} />
            </div>
            <div>
              <label className="label">Min Fee (₹)</label>
              <input type="number" className="input" placeholder="0" value={filters.minFee}
                onChange={e => setFilters(p => ({ ...p, minFee: e.target.value }))} />
            </div>
            <div>
              <label className="label">Max Fee (₹)</label>
              <input type="number" className="input" placeholder="5000" value={filters.maxFee}
                onChange={e => setFilters(p => ({ ...p, maxFee: e.target.value }))} />
            </div>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <LoadingSpinner text="Finding doctors…" />
        ) : doctors.length === 0 ? (
          <EmptyState title="No doctors found" description="Try adjusting your filters or search term" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {doctors.map(d => <DoctorCard key={d.id} doctor={d} />)}
          </div>
        )}
      </div>
    </div>
  )
}
