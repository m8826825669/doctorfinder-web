import Link from 'next/link'
import Navbar from '@/components/Navbar'
import { Search, Shield, Clock, Star, ArrowRight, Stethoscope } from 'lucide-react'

const specializations = [
  'Cardiologist','Dermatologist','Orthopedic','Gynecologist',
  'Neurologist','Pediatrician','Psychiatrist','ENT Specialist',
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-4">
              Find & Book the Best<br />
              <span className="text-blue-200">Doctors Near You</span>
            </h1>
            <p className="text-blue-100 text-lg mb-8">
              Book appointments with 500+ verified doctors across India. Instant confirmation, zero waiting.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link href="/doctors" className="inline-flex items-center gap-2 bg-white text-blue-700 font-semibold px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors">
                <Search size={18} /> Find a Doctor
              </Link>
              <Link href="/register" className="inline-flex items-center gap-2 border-2 border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors">
                Get Started <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { icon: Search,  title: 'Find Specialists', desc: 'Search by specialization, city, language, and fee range' },
            { icon: Clock,   title: 'Instant Booking',  desc: 'Real-time slot availability. Book in under 60 seconds' },
            { icon: Shield,  title: 'Verified Doctors', desc: 'Every doctor is manually verified by our admin team' },
          ].map(f => (
            <div key={f.title} className="card text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <f.icon size={22} className="text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Specializations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Specialization</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {specializations.map(s => (
            <Link
              key={s}
              href={`/doctors?specialization=${encodeURIComponent(s)}`}
              className="card hover:border-blue-300 hover:shadow-md transition-all text-center py-4 border border-gray-100"
            >
              <Stethoscope size={20} className="text-blue-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-800">{s}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="bg-blue-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            {[
              { n: '500+',  l: 'Verified Doctors' },
              { n: '50+',   l: 'Specializations' },
              { n: '10K+',  l: 'Appointments Booked' },
              { n: '4.8★',  l: 'Average Rating' },
            ].map(s => (
              <div key={s.l}>
                <div className="text-3xl font-bold">{s.n}</div>
                <div className="text-blue-200 text-sm mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 text-center text-sm">
        <p>© 2025 DoctorFinder · Built with ❤️ for India's healthcare</p>
      </footer>
    </div>
  )
}
