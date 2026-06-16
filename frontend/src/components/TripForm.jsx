import { useState } from 'react'

const ALL_VIBES = [
  { id: 'budget',    label: 'Budget',         emoji: '💸', description: 'Free & cheap everything',   activeColor: 'border-green-400 bg-green-50 text-green-800' },
  { id: 'authentic', label: 'Authentic Local', emoji: '🏛️', description: 'Hidden gems, real locals',  activeColor: 'border-amber-400 bg-amber-50 text-amber-800' },
  { id: 'adventure', label: 'Adventure',       emoji: '🧗', description: 'Active & outdoorsy',        activeColor: 'border-orange-400 bg-orange-50 text-orange-800' },
  { id: 'luxury',    label: 'Luxury',          emoji: '✨', description: 'The best of everything',    activeColor: 'border-violet-400 bg-violet-50 text-violet-800' },
  { id: 'foodie',    label: 'Foodie',          emoji: '🍜', description: 'Eat your way through it',   activeColor: 'border-pink-400 bg-pink-50 text-pink-800' },
]

const today = new Date().toISOString().split('T')[0]
const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
const twoWeeks = new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]

export default function TripForm({ onSubmit }) {
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState(nextWeek)
  const [endDate, setEndDate] = useState(twoWeeks)
  const [selectedVibes, setSelectedVibes] = useState(ALL_VIBES.map(v => v.id))
  const [notes, setNotes] = useState('')

  const toggleVibe = (id) => {
    setSelectedVibes(prev =>
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!destination.trim() || selectedVibes.length === 0) return
    onSubmit({ destination: destination.trim(), startDate, endDate, vibes: selectedVibes, notes: notes.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl shadow-xl border border-white/80 p-8 space-y-7">

        {/* Destination */}
        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
            Where to? 🌍
          </label>
          <input
            type="text"
            value={destination}
            onChange={e => setDestination(e.target.value)}
            placeholder="e.g. Lisbon, Tokyo, Buenos Aires…"
            required
            className="w-full border-2 border-slate-200 rounded-2xl px-5 py-3.5 text-lg font-semibold text-slate-800 placeholder-slate-300 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all"
          />
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
              From 📅
            </label>
            <input
              type="date"
              value={startDate}
              min={today}
              onChange={e => setStartDate(e.target.value)}
              required
              className="w-full border-2 border-slate-200 rounded-2xl px-4 py-3.5 font-semibold text-slate-700 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
              To 🏁
            </label>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={e => setEndDate(e.target.value)}
              required
              className="w-full border-2 border-slate-200 rounded-2xl px-4 py-3.5 font-semibold text-slate-700 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all"
            />
          </div>
        </div>

        {/* Vibes */}
        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
            Planning vibes 🎨 <span className="font-normal normal-case text-slate-400">(pick at least one)</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ALL_VIBES.map(vibe => {
              const active = selectedVibes.includes(vibe.id)
              return (
                <button
                  key={vibe.id}
                  type="button"
                  onClick={() => toggleVibe(vibe.id)}
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border-2 text-left transition-all font-medium ${
                    active
                      ? vibe.activeColor
                      : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xl leading-none mt-0.5">{vibe.emoji}</span>
                  <div>
                    <div className="text-sm font-bold">{vibe.label}</div>
                    <div className="text-xs mt-0.5 opacity-70">{vibe.description}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Travel notes */}
        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
            Travel notes 📝{' '}
            <span className="font-normal normal-case text-slate-400">(optional)</span>
          </label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value.slice(0, 500))}
            placeholder="e.g. travelling with a toddler, vegetarian, hate early mornings, must see street art, allergic to shellfish…"
            rows={3}
            className="w-full border-2 border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-slate-700 placeholder-slate-300 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all resize-none"
          />
          <div className={`text-right text-xs mt-1 ${notes.length >= 450 ? 'text-orange-400' : 'text-slate-300'}`}>
            {notes.length} / 500
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!destination.trim() || selectedVibes.length === 0}
          className="w-full py-4 rounded-2xl font-extrabold text-lg text-white bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 hover:from-violet-600 hover:via-fuchsia-600 hover:to-pink-600 shadow-lg shadow-violet-200 hover:shadow-violet-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
        >
          Find My Destination ✈️
        </button>
      </div>
    </form>
  )
}
